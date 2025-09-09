import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { apiRequest } from "@/lib/queryClient";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { 
  Snowflake, 
  Sun, 
  Clock, 
  User,
  Calendar,
  Settings,
  Play,
  AlertTriangle
} from "lucide-react";
import { useLanguage } from "@/contexts/language-provider";
import { useToast } from "@/hooks/use-toast";

interface QrCode {
  id: string;
  name: string;
  userId: string;
  shortCode: string;
  destinationUrl: string;
  isActive: boolean;
  isFrozen?: boolean;
  frozenAt?: string;
  unfreezeAt?: string;
  freezeReason?: 'automatic' | 'admin' | 'user_request';
  autoFreezeEnabled?: boolean;
  createdAt: string;
  updatedAt: string;
}

export function QrFreezeManagement() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedQrCode, setSelectedQrCode] = useState<QrCode | null>(null);
  const [unfreezeDate, setUnfreezeDate] = useState("");
  const [isUnfreezeDialogOpen, setIsUnfreezeDialogOpen] = useState(false);

  // Fetch frozen QR codes
  const { data: frozenQrCodes, isLoading } = useQuery<QrCode[]>({
    queryKey: ['/api/admin/frozen-qr-codes']
  });

  // Freeze QR code mutation
  const freezeMutation = useMutation({
    mutationFn: ({ id, unfreezeAt }: { id: string; unfreezeAt?: string }) =>
      apiRequest('POST', `/api/admin/qr-codes/${id}/freeze`, { unfreezeAt, reason: 'admin' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/frozen-qr-codes'] });
      toast({
        title: t("QR Code Frozen"),
        description: t("The QR code has been successfully frozen."),
      });
    },
    onError: () => {
      toast({
        title: t("Error"),
        description: t("Failed to freeze QR code. Please try again."),
        variant: "destructive"
      });
    }
  });

  // Unfreeze QR code mutation
  const unfreezeMutation = useMutation({
    mutationFn: ({ id, unfreezeAt }: { id: string; unfreezeAt?: string }) =>
      apiRequest('POST', `/api/admin/qr-codes/${id}/unfreeze`, { unfreezeAt }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/frozen-qr-codes'] });
      setIsUnfreezeDialogOpen(false);
      setSelectedQrCode(null);
      setUnfreezeDate("");
      toast({
        title: t("QR Code Unfrozen"),
        description: t("The QR code has been successfully unfrozen."),
      });
    },
    onError: () => {
      toast({
        title: t("Error"),
        description: t("Failed to unfreeze QR code. Please try again."),
        variant: "destructive"
      });
    }
  });

  // Update freeze settings mutation
  const updateFreezeSettingsMutation = useMutation({
    mutationFn: ({ id, autoFreezeEnabled }: { id: string; autoFreezeEnabled: boolean }) =>
      apiRequest('PUT', `/api/admin/qr-codes/${id}/freeze-settings`, { autoFreezeEnabled }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/frozen-qr-codes'] });
      toast({
        title: t("Settings Updated"),
        description: t("Auto-freeze settings have been updated successfully."),
      });
    },
    onError: () => {
      toast({
        title: t("Error"),
        description: t("Failed to update freeze settings. Please try again."),
        variant: "destructive"
      });
    }
  });

  // Run auto-freeze mutation
  const runAutoFreezeMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/admin/run-auto-freeze');
      return response.json();
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/frozen-qr-codes'] });
      toast({
        title: t("Auto-freeze Complete"),
        description: t(`${data.frozenCount} QR codes were automatically frozen from ${data.totalChecked} checked.`),
      });
    },
    onError: () => {
      toast({
        title: t("Error"),
        description: t("Failed to run auto-freeze. Please try again."),
        variant: "destructive"
      });
    }
  });

  const handleUnfreeze = (qrCode: QrCode) => {
    setSelectedQrCode(qrCode);
    setIsUnfreezeDialogOpen(true);
  };

  const handleUnfreezeSubmit = () => {
    if (!selectedQrCode) return;
    
    unfreezeMutation.mutate({
      id: selectedQrCode.id,
      unfreezeAt: unfreezeDate || undefined
    });
  };

  const toggleAutoFreeze = (qrCode: QrCode) => {
    updateFreezeSettingsMutation.mutate({
      id: qrCode.id,
      autoFreezeEnabled: !qrCode.autoFreezeEnabled
    });
  };

  const getReasonBadgeVariant = (reason: string) => {
    switch (reason) {
      case 'automatic': return 'default';
      case 'admin': return 'destructive';
      case 'user_request': return 'secondary';
      default: return 'outline';
    }
  };

  const getReasonText = (reason: string) => {
    switch (reason) {
      case 'automatic': return t('Automatic');
      case 'admin': return t('Admin Action');
      case 'user_request': return t('User Request');
      default: return reason;
    }
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <Snowflake className="h-5 w-5 text-blue-500" />
              <CardTitle>QR Code Freeze Management</CardTitle>
            </div>
            <div className="flex space-x-2">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button 
                    variant="outline"
                    size="sm"
                    disabled={runAutoFreezeMutation.isPending}
                    data-testid="button-run-autofreeze"
                  >
                    <Play className="h-4 w-4 mr-2" />
                    {t("Run Auto-Freeze")}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>{t("Run Auto-Freeze Check")}</AlertDialogTitle>
                    <AlertDialogDescription>
                      {t("This will automatically freeze all QR codes that are older than 30 days and have auto-freeze enabled. Users will be notified about frozen codes. Continue?")}
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>{t("Cancel")}</AlertDialogCancel>
                    <AlertDialogAction 
                      onClick={() => runAutoFreezeMutation.mutate()}
                      data-testid="button-confirm-autofreeze"
                    >
                      {t("Run Auto-Freeze")}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {!frozenQrCodes || frozenQrCodes.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Snowflake className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>{t("No frozen QR codes found.")}</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("QR Code")}</TableHead>
                  <TableHead>{t("Owner")}</TableHead>
                  <TableHead>{t("Frozen At")}</TableHead>
                  <TableHead>{t("Reason")}</TableHead>
                  <TableHead>{t("Auto-Freeze")}</TableHead>
                  <TableHead>{t("Unfreeze At")}</TableHead>
                  <TableHead>{t("Actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {frozenQrCodes.map((qrCode) => (
                  <TableRow key={qrCode.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium" data-testid={`text-qrcode-name-${qrCode.id}`}>
                          {qrCode.name}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {qrCode.shortCode}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4" />
                        <span>{qrCode.userId}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {qrCode.frozenAt && (
                        <div className="flex items-center space-x-2">
                          <Clock className="h-4 w-4" />
                          <span>{format(new Date(qrCode.frozenAt), "MMM dd, yyyy HH:mm")}</span>
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getReasonBadgeVariant(qrCode.freezeReason || 'unknown')}>
                        {getReasonText(qrCode.freezeReason || 'unknown')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleAutoFreeze(qrCode)}
                        disabled={updateFreezeSettingsMutation.isPending}
                        data-testid={`button-toggle-autofreeze-${qrCode.id}`}
                      >
                        <Settings className="h-4 w-4 mr-2" />
                        {qrCode.autoFreezeEnabled ? t("Disable") : t("Enable")}
                      </Button>
                    </TableCell>
                    <TableCell>
                      {qrCode.unfreezeAt && (
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-4 w-4" />
                          <span>{format(new Date(qrCode.unfreezeAt), "MMM dd, yyyy HH:mm")}</span>
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleUnfreeze(qrCode)}
                        disabled={unfreezeMutation.isPending}
                        data-testid={`button-unfreeze-${qrCode.id}`}
                      >
                        <Sun className="h-4 w-4 mr-2" />
                        {t("Unfreeze")}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Unfreeze Dialog */}
      <Dialog open={isUnfreezeDialogOpen} onOpenChange={setIsUnfreezeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("Unfreeze QR Code")}</DialogTitle>
            <DialogDescription>
              {t("Unfreeze the selected QR code. Optionally set a future freeze date.")}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {selectedQrCode && (
              <div className="p-4 bg-muted rounded-lg">
                <div className="font-medium" data-testid="text-selected-qrcode-name">
                  {selectedQrCode.name}
                </div>
                <div className="text-sm text-muted-foreground">
                  {selectedQrCode.shortCode} - {selectedQrCode.destinationUrl}
                </div>
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="unfreezeDate">{t("Future Freeze Date (Optional)")}</Label>
              <Input
                id="unfreezeDate"
                type="datetime-local"
                value={unfreezeDate}
                onChange={(e) => setUnfreezeDate(e.target.value)}
                data-testid="input-unfreeze-date"
              />
              <p className="text-sm text-muted-foreground">
                {t("Leave empty to unfreeze permanently, or set a date when it should be frozen again.")}
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsUnfreezeDialogOpen(false)}
              data-testid="button-cancel-unfreeze"
            >
              {t("Cancel")}
            </Button>
            <Button 
              onClick={handleUnfreezeSubmit}
              disabled={unfreezeMutation.isPending}
              data-testid="button-confirm-unfreeze"
            >
              <Sun className="h-4 w-4 mr-2" />
              {t("Unfreeze")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}