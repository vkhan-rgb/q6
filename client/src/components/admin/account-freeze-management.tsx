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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Snowflake, 
  Sun, 
  Clock, 
  User,
  Calendar,
  Settings,
  Play,
  AlertTriangle,
  CreditCard,
  UserX
} from "lucide-react";
import { useLanguage } from "@/contexts/language-provider";
import { useToast } from "@/hooks/use-toast";

interface Account {
  id: string;
  email: string;
  role: string;
  isAccountFrozen: boolean;
  accountExpiresAt?: string;
  autoFreezeEnabled: boolean;
  unfreezeAt?: string;
  subscriptionType?: string;
  lastPaymentAmount?: number;
  createdAt: string;
}

export function AccountFreezeManagement() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [unfreezeDate, setUnfreezeDate] = useState("");
  const [extensionDays, setExtensionDays] = useState("30");
  const [subscriptionType, setSubscriptionType] = useState("monthly");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [isUnfreezeDialogOpen, setIsUnfreezeDialogOpen] = useState(false);
  const [isExtendSubscriptionDialogOpen, setIsExtendSubscriptionDialogOpen] = useState(false);

  // Fetch frozen accounts
  const { data: frozenAccounts, isLoading } = useQuery<Account[]>({
    queryKey: ['/api/admin/frozen-accounts']
  });

  // Freeze account mutation
  const freezeMutation = useMutation({
    mutationFn: ({ userId, unfreezeAt }: { userId: string; unfreezeAt?: string }) =>
      apiRequest('POST', `/api/admin/accounts/${userId}/freeze`, { unfreezeAt }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/frozen-accounts'] });
      toast({
        title: t("admin.account_frozen"),
        description: t("admin.account_frozen_description"),
      });
    },
    onError: () => {
      toast({
        title: t("Error"),
        description: t("admin.failed_freeze_account"),
        variant: "destructive"
      });
    }
  });

  // Unfreeze account mutation
  const unfreezeMutation = useMutation({
    mutationFn: ({ userId, extensionDays }: { userId: string; extensionDays: number }) =>
      apiRequest('POST', `/api/admin/accounts/${userId}/unfreeze`, { extensionDays }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/frozen-accounts'] });
      setIsUnfreezeDialogOpen(false);
      setSelectedAccount(null);
      setExtensionDays("30");
      toast({
        title: t("admin.account_unfrozen"),
        description: t("admin.account_unfrozen_description"),
      });
    },
    onError: () => {
      toast({
        title: t("Error"),
        description: t("admin.failed_unfreeze_account"),
        variant: "destructive"
      });
    }
  });

  // Update freeze settings mutation
  const updateFreezeSettingsMutation = useMutation({
    mutationFn: ({ userId, autoFreezeEnabled }: { userId: string; autoFreezeEnabled: boolean }) =>
      apiRequest('PUT', `/api/admin/accounts/${userId}/freeze-settings`, { autoFreezeEnabled }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/frozen-accounts'] });
      toast({
        title: t("admin.settings_updated"),
        description: t("admin.auto_freeze_settings_updated"),
      });
    },
    onError: () => {
      toast({
        title: t("Error"),
        description: t("admin.failed_update_freeze_settings"),
        variant: "destructive"
      });
    }
  });

  // Extend subscription mutation
  const extendSubscriptionMutation = useMutation({
    mutationFn: ({ userId, subscriptionType, paymentAmount }: { userId: string; subscriptionType: string; paymentAmount: number }) =>
      apiRequest('POST', `/api/admin/accounts/${userId}/extend-subscription`, { subscriptionType, paymentAmount }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/frozen-accounts'] });
      setIsExtendSubscriptionDialogOpen(false);
      setSelectedAccount(null);
      setSubscriptionType("monthly");
      setPaymentAmount("");
      toast({
        title: t("admin.subscription_extended"),
        description: t("admin.subscription_extended_description"),
      });
    },
    onError: () => {
      toast({
        title: t("Error"),
        description: t("admin.failed_extend_subscription"),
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
      queryClient.invalidateQueries({ queryKey: ['/api/admin/frozen-accounts'] });
      toast({
        title: t("admin.auto_freeze_complete"),
        description: t(`${data.frozenCount} accounts were automatically frozen from ${data.totalChecked} checked.`),
      });
    },
    onError: () => {
      toast({
        title: t("Error"),
        description: t("admin.failed_run_auto_freeze"),
        variant: "destructive"
      });
    }
  });

  const handleUnfreeze = () => {
    if (selectedAccount) {
      unfreezeMutation.mutate({
        userId: selectedAccount.id,
        extensionDays: parseInt(extensionDays) || 30
      });
    }
  };

  const handleExtendSubscription = () => {
    if (selectedAccount && paymentAmount) {
      extendSubscriptionMutation.mutate({
        userId: selectedAccount.id,
        subscriptionType,
        paymentAmount: parseFloat(paymentAmount)
      });
    }
  };

  const getAccountStatusBadge = (account: Account) => {
    if (account.isAccountFrozen) {
      return <Badge variant="destructive" className="flex items-center gap-1">
        <Snowflake className="h-3 w-3" />
        {t("admin.frozen")}
      </Badge>;
    }
    
    if (account.accountExpiresAt && new Date(account.accountExpiresAt) <= new Date()) {
      return <Badge variant="secondary" className="flex items-center gap-1">
        <Clock className="h-3 w-3" />
        {t("admin.expired")}
      </Badge>;
    }
    
    return <Badge variant="default" className="flex items-center gap-1">
      <Sun className="h-3 w-3" />
      {t("Active")}
    </Badge>;
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <UserX className="h-5 w-5 text-blue-500" />
            <span>{t("admin.account_management")}</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p>{t("admin.loading_accounts")}</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <UserX className="h-5 w-5 text-blue-500" />
            <CardTitle>{t("admin.account_freeze_management")}</CardTitle>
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
                  {t("admin.run_auto_freeze")}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{t("admin.run_auto_freeze_check")}</AlertDialogTitle>
                  <AlertDialogDescription>
                    {t("admin.auto_freeze_description")}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{t("Cancel")}</AlertDialogCancel>
                  <AlertDialogAction 
                    onClick={() => runAutoFreezeMutation.mutate()}
                    data-testid="button-confirm-autofreeze"
                  >
                    {t("admin.run_auto_freeze")}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {!frozenAccounts || frozenAccounts.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <UserX className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>{t("admin.no_frozen_accounts")}</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("Email")}</TableHead>
                <TableHead>{t("Status")}</TableHead>
                <TableHead>{t("admin.expires_at")}</TableHead>
                <TableHead>{t("admin.subscription")}</TableHead>
                <TableHead>{t("admin.auto_freeze")}</TableHead>
                <TableHead>{t("Created")}</TableHead>
                <TableHead>{t("Actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {frozenAccounts.map((account) => (
                <TableRow key={account.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span>{account.email}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {getAccountStatusBadge(account)}
                  </TableCell>
                  <TableCell>
                    {account.accountExpiresAt ? (
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>{format(new Date(account.accountExpiresAt), 'MMM dd, yyyy')}</span>
                      </div>
                    ) : (
                      <span className="text-muted-foreground">{t("Never")}</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <CreditCard className="h-4 w-4 text-muted-foreground" />
                      <span className="capitalize">{account.subscriptionType || t("admin.trial")}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={account.autoFreezeEnabled ? "default" : "secondary"}>
                      {account.autoFreezeEnabled ? t("admin.enabled") : t("admin.disabled")}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span>{format(new Date(account.createdAt), 'MMM dd, yyyy')}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      {account.isAccountFrozen ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedAccount(account);
                            setIsUnfreezeDialogOpen(true);
                          }}
                          data-testid={`button-unfreeze-${account.id}`}
                        >
                          <Sun className="h-4 w-4 mr-1" />
                          {t("admin.unfreeze")}
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => freezeMutation.mutate({ userId: account.id })}
                          data-testid={`button-freeze-${account.id}`}
                        >
                          <Snowflake className="h-4 w-4 mr-1" />
                          {t("admin.freeze")}
                        </Button>
                      )}
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedAccount(account);
                          setIsExtendSubscriptionDialogOpen(true);
                        }}
                        data-testid={`button-extend-${account.id}`}
                      >
                        <CreditCard className="h-4 w-4 mr-1" />
                        {t("admin.extend")}
                      </Button>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => 
                          updateFreezeSettingsMutation.mutate({
                            userId: account.id,
                            autoFreezeEnabled: !account.autoFreezeEnabled
                          })
                        }
                        data-testid={`button-toggle-autofreeze-${account.id}`}
                      >
                        <Settings className="h-4 w-4 mr-1" />
                        {account.autoFreezeEnabled ? t("admin.disable_auto") : t("admin.enable_auto")}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>

      {/* Unfreeze Dialog */}
      <Dialog open={isUnfreezeDialogOpen} onOpenChange={setIsUnfreezeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("admin.unfreeze_account")}</DialogTitle>
            <DialogDescription>
              {t("admin.unfreeze_account_description")}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="extension-days">{t("admin.extension_days")}</Label>
              <Input
                id="extension-days"
                type="number"
                value={extensionDays}
                onChange={(e) => setExtensionDays(e.target.value)}
                placeholder="30"
                min="1"
                max="365"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsUnfreezeDialogOpen(false)}>
              {t("Cancel")}
            </Button>
            <Button 
              onClick={handleUnfreeze}
              disabled={unfreezeMutation.isPending}
              data-testid="button-confirm-unfreeze"
            >
              {t("admin.unfreeze_account")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Extend Subscription Dialog */}
      <Dialog open={isExtendSubscriptionDialogOpen} onOpenChange={setIsExtendSubscriptionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("admin.extend_subscription")}</DialogTitle>
            <DialogDescription>
              {t("admin.extend_subscription_description")}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="subscription-type">{t("admin.subscription_type")}</Label>
              <Select value={subscriptionType} onValueChange={setSubscriptionType}>
                <SelectTrigger>
                  <SelectValue placeholder={t("admin.select_subscription_type")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">{t("admin.monthly")}</SelectItem>
                  <SelectItem value="yearly">{t("admin.yearly")}</SelectItem>
                  <SelectItem value="lifetime">{t("admin.lifetime")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="payment-amount">{t("admin.payment_amount")}</Label>
              <Input
                id="payment-amount"
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                placeholder="29.99"
                min="0"
                step="0.01"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsExtendSubscriptionDialogOpen(false)}>
              {t("Cancel")}
            </Button>
            <Button 
              onClick={handleExtendSubscription}
              disabled={extendSubscriptionMutation.isPending || !paymentAmount}
              data-testid="button-confirm-extend"
            >
              {t("admin.extend_subscription")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}