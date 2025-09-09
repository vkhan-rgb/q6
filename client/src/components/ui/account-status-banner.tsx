import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/contexts/language-provider";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  AlertTriangle, 
  Clock, 
  CreditCard, 
  Snowflake,
  Calendar
} from "lucide-react";
import { format, differenceInDays } from "date-fns";

export function AccountStatusBanner() {
  const { user } = useAuth();
  const { t } = useLanguage();

  if (!user || user.role === 'admin') {
    return null;
  }

  const now = new Date();
  const isAccountFrozen = user.isAccountFrozen;
  const accountExpiresAt = user.accountExpiresAt ? new Date(user.accountExpiresAt) : null;
  const isExpired = accountExpiresAt && accountExpiresAt <= now;
  const daysUntilExpiry = accountExpiresAt ? differenceInDays(accountExpiresAt, now) : null;

  // Show frozen account banner
  if (isAccountFrozen) {
    return (
      <Alert variant="destructive" className="mx-4 my-2">
        <Snowflake className="h-4 w-4" />
        <AlertDescription className="flex items-center justify-between">
          <div>
            <strong>{t("Account Frozen")}</strong>
            <p className="text-sm mt-1">
              {t("Your account has been frozen. Please contact support to reactivate your account and restore full functionality.")}
            </p>
          </div>
          <Badge variant="destructive" className="ml-4">
            <Snowflake className="h-3 w-3 mr-1" />
            {t("Frozen")}
          </Badge>
        </AlertDescription>
      </Alert>
    );
  }

  // Show expired account banner
  if (isExpired) {
    return (
      <Alert variant="destructive" className="mx-4 my-2">
        <Clock className="h-4 w-4" />
        <AlertDescription className="flex items-center justify-between">
          <div>
            <strong>{t("Subscription Expired")}</strong>
            <p className="text-sm mt-1">
              {t("Your subscription expired on")} {accountExpiresAt && format(accountExpiresAt, 'MMM dd, yyyy')}. 
              {t(" Please renew to continue using QR Analytics.")}
            </p>
          </div>
          <div className="ml-4 flex items-center space-x-2">
            <Badge variant="destructive">
              <Clock className="h-3 w-3 mr-1" />
              {t("Expired")}
            </Badge>
            <Button size="sm" variant="outline">
              <CreditCard className="h-4 w-4 mr-1" />
              {t("Renew")}
            </Button>
          </div>
        </AlertDescription>
      </Alert>
    );
  }

  // Show warning for accounts expiring soon (7 days or less)
  if (daysUntilExpiry !== null && daysUntilExpiry <= 7 && daysUntilExpiry > 0) {
    return (
      <Alert variant="default" className="mx-4 my-2">
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription className="flex items-center justify-between">
          <div>
            <strong>{t("Subscription Expiring Soon")}</strong>
            <p className="text-sm mt-1">
              {t("Your subscription expires in")} {daysUntilExpiry} {daysUntilExpiry === 1 ? t("day") : t("days")} 
              {accountExpiresAt && ` (${format(accountExpiresAt, 'MMM dd, yyyy')})`}. 
              {t(" Renew now to avoid interruption.")}
            </p>
          </div>
          <div className="ml-4 flex items-center space-x-2">
            <Badge variant="secondary">
              <Calendar className="h-3 w-3 mr-1" />
              {daysUntilExpiry} {daysUntilExpiry === 1 ? t("day") : t("days")} {t("left")}
            </Badge>
            <Button size="sm" variant="outline">
              <CreditCard className="h-4 w-4 mr-1" />
              {t("Renew")}
            </Button>
          </div>
        </AlertDescription>
      </Alert>
    );
  }

  // Show trial info for accounts without expiry date (new users)
  if (!accountExpiresAt) {
    return (
      <Alert variant="default" className="mx-4 my-2">
        <Calendar className="h-4 w-4" />
        <AlertDescription className="flex items-center justify-between">
          <div>
            <strong>{t("Welcome to Your Free Trial!")}</strong>
            <p className="text-sm mt-1">
              {t("You're on a 30-day free trial. Upgrade anytime to continue using QR Analytics beyond the trial period.")}
            </p>
          </div>
          <div className="ml-4 flex items-center space-x-2">
            <Badge variant="default">
              <Calendar className="h-3 w-3 mr-1" />
              {t("Trial")}
            </Badge>
            <Button size="sm" variant="outline">
              <CreditCard className="h-4 w-4 mr-1" />
              {t("Upgrade")}
            </Button>
          </div>
        </AlertDescription>
      </Alert>
    );
  }

  return null;
}