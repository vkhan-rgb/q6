import { useState } from "react";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserSearchCombobox } from "@/components/ui/user-search-combobox";
import { Switch } from "@/components/ui/switch";
import { Send, Users, User as UserIcon } from "lucide-react";
import { useLanguage } from "@/contexts/language-provider";

export function NotificationManagement() {
  const { toast } = useToast();
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [isGlobal, setIsGlobal] = useState(true);
  const [formData, setFormData] = useState({
    title: "",
    message: "",
    type: "info" as "info" | "success" | "warning" | "error",
    userId: ""
  });

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
  });

  const sendNotificationMutation = useMutation({
    mutationFn: async (notificationData: any) => {
      const response = await apiRequest("POST", "/api/admin/notifications", notificationData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: t("common.success"),
        description: t("notifications.sent_successfully"),
      });
      // Reset form
      setFormData({
        title: "",
        message: "",
        type: "info",
        userId: ""
      });
    },
    onError: (error: any) => {
      toast({
        title: t("common.error"),
        description: error.message || t("notifications.send_failed"),
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.message.trim()) {
      toast({
        title: t("common.error"),
        description: t("notifications.title_message_required"),
        variant: "destructive",
      });
      return;
    }

    if (!isGlobal && !formData.userId) {
      toast({
        title: t("common.error"),
        description: t("notifications.select_user_required"),
        variant: "destructive",
      });
      return;
    }

    sendNotificationMutation.mutate({
      title: formData.title,
      message: formData.message,
      type: formData.type,
      isGlobal,
      userId: isGlobal ? undefined : formData.userId
    });
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "success":
        return "border-green-200 bg-green-50";
      case "warning":
        return "border-yellow-200 bg-yellow-50";
      case "error":
        return "border-red-200 bg-red-50";
      default:
        return "border-blue-200 bg-blue-50";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "success":
        return "✅";
      case "warning":
        return "⚠️";
      case "error":
        return "❌";
      default:
        return "ℹ️";
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Send Notification Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Send className="w-5 h-5" />
            <span>{t("notifications.send_notification")}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Global vs Individual Toggle */}
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center space-x-3">
                {isGlobal ? (
                  <Users className="w-5 h-5 text-blue-600" />
                ) : (
                  <UserIcon className="w-5 h-5 text-green-600" />
                )}
                <div>
                  <p className="font-medium">
                    {isGlobal ? t("notifications.send_to_all_users") : t("notifications.send_to_specific_user")}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {isGlobal 
                      ? t("notifications.visible_to_all") 
                      : t("notifications.visible_to_selected")
                    }
                  </p>
                </div>
              </div>
              <Switch
                checked={isGlobal}
                onCheckedChange={setIsGlobal}
              />
            </div>

            {/* User Selection (if not global) */}
            {!isGlobal && (
              <div>
                <Label htmlFor="userId">{t("notifications.select_user")}</Label>
                <UserSearchCombobox
                  users={users}
                  value={formData.userId}
                  onValueChange={(value) => setFormData(prev => ({ ...prev, userId: value }))}
                  placeholder={t("notifications.search_select_user")}
                />
              </div>
            )}

            {/* Notification Type */}
            <div>
              <Label htmlFor="type">{t("notifications.notification_type")}</Label>
              <Select value={formData.type} onValueChange={(value: any) => setFormData(prev => ({ ...prev, type: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="info">ℹ️ {t("notifications.information")}</SelectItem>
                  <SelectItem value="success">✅ {t("notifications.success")}</SelectItem>
                  <SelectItem value="warning">⚠️ {t("notifications.warning")}</SelectItem>
                  <SelectItem value="error">❌ {t("notifications.error")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Title */}
            <div>
              <Label htmlFor="title">{t("notifications.title")}</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder={t("notifications.title_placeholder")}
                maxLength={100}
              />
            </div>

            {/* Message */}
            <div>
              <Label htmlFor="message">{t("notifications.message")}</Label>
              <Textarea
                id="message"
                value={formData.message}
                onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                placeholder={t("notifications.message_placeholder")}
                rows={4}
                maxLength={500}
              />
              <p className="text-xs text-muted-foreground mt-1">
                {formData.message.length}/500 characters
              </p>
            </div>

            <Button 
              type="submit" 
              disabled={sendNotificationMutation.isPending}
              className="w-full"
            >
              {sendNotificationMutation.isPending ? t("notifications.sending") : t("notifications.send_button")}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Preview */}
      <Card>
        <CardHeader>
          <CardTitle>{t("notifications.preview")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {t("notifications.preview_description")}
            </p>
            
            <div className={`rounded-lg border p-3 ${getTypeColor(formData.type)}`}>
              <div className="flex items-start justify-between space-x-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-sm">
                      {getTypeIcon(formData.type)}
                    </span>
                    <p className="text-sm font-medium">
                      {formData.title || t("notifications.notification_title")}
                    </p>
                    <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">
                    {formData.message || t("notifications.message_placeholder_preview")}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {t("notifications.just_now")}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 bg-muted rounded-lg">
              <h4 className="text-sm font-medium mb-2">{t("notifications.delivery_details")}</h4>
              <div className="space-y-1 text-xs text-muted-foreground">
                <p>{t("notifications.type")}: {formData.type}</p>
                <p>{t("notifications.audience")}: {isGlobal ? t("notifications.all_users") : formData.userId ? users.find(u => u.id === formData.userId)?.fullName || t("notifications.selected_user") : t("notifications.no_user_selected")}</p>
                <p>{t("notifications.recipients")}: {isGlobal ? t("notifications.recipients_count", { count: users.length }) : t("notifications.recipient_single")}</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}