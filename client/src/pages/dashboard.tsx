import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { useLanguage } from "@/contexts/language-provider";
import { ScanAnalyticsChart } from "@/components/charts/scan-analytics-chart";
import { QRCodeTable } from "@/components/qr/qr-code-table";
import { ActivationKeyForm } from "@/components/user/activation-key-form";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { QrCode } from "@shared/schema";
import { 
  QrCode as QrCodeIcon, 
  TrendingUp, 
  Calendar, 
  Battery,
  ArrowUp,
  ArrowDown,
  Activity
} from "lucide-react";

export default function Dashboard() {
  const { t } = useLanguage();
  const { data: dashboardStats, isLoading: statsLoading } = useQuery<{
    totalQrCodes: number;
    totalScans: number;
    monthlyScans: number;
    remainingQuota: number;
  }>({
    queryKey: ["/api/analytics/dashboard"],
  });

  const { data: qrCodes = [], isLoading: qrCodesLoading } = useQuery<QrCode[]>({
    queryKey: ["/api/qr-codes"],
  });

  const { data: chartData, isLoading: chartLoading } = useQuery<{
    scanTrends: Array<{ date: string; scans: number }>;
    deviceBreakdown: Array<{ device: string; count: number; percentage: number }>;
    topQrCodes: Array<{ id: string; name: string; scans: number }>;
  }>({
    queryKey: ["/api/analytics/charts/30d"],
  });

  const { data: recentScansData, isLoading: scansLoading } = useQuery<{
    scans: Array<{
      qrCodeName: string;
      qrCodeId: string;
      ipAddress: string;
      country: string;
      city: string;
      device: string;
      browser: string;
      os: string;
      scannedAt: string;
    }>;
    totalCount: number;
    page: number;
    limit: number;
  }>({
    queryKey: ["/api/analytics/scans/7d?page=1&limit=10"],
  });

  const stats = {
    totalQrCodes: dashboardStats?.totalQrCodes ?? 0,
    totalScans: dashboardStats?.totalScans ?? 0,
    monthlyScans: dashboardStats?.monthlyScans ?? 0,
    remainingQuota: dashboardStats?.remainingQuota ?? 0,
  };

  const recentQrCodes = Array.isArray(qrCodes) ? qrCodes.slice(0, 5) : [];

  // Calculate percentage changes based on chart data
  const calculateChange = (currentValue: number, type: 'qr' | 'scans' | 'monthly') => {
    if (!chartData?.scanTrends || chartData.scanTrends.length < 2) return undefined;
    
    const trends = chartData.scanTrends;
    const recentScans = trends.slice(-7).reduce((sum, day) => sum + day.scans, 0);
    const previousScans = trends.slice(-14, -7).reduce((sum, day) => sum + day.scans, 0);
    
    if (previousScans === 0) return undefined;
    
    const percentageChange = ((recentScans - previousScans) / previousScans * 100);
    const sign = percentageChange >= 0 ? '+' : '';
    
    return `${sign}${Math.abs(percentageChange).toFixed(0)}% this week`;
  };

  // Generate real activities from recent scans
  const generateRealActivities = () => {
    if (!recentScansData?.scans || recentScansData.scans.length === 0) {
      return [];
    }

    const activities = recentScansData.scans.slice(0, 3).map((scan, index) => {
      const timeAgo = new Date(scan.scannedAt);
      const now = new Date();
      const diffInMinutes = Math.floor((now.getTime() - timeAgo.getTime()) / (1000 * 60));
      
      let timeString;
      if (diffInMinutes < 60) {
        timeString = `${diffInMinutes} minutes ago`;
      } else if (diffInMinutes < 1440) {
        const hours = Math.floor(diffInMinutes / 60);
        timeString = `${hours} hour${hours > 1 ? 's' : ''} ago`;
      } else {
        const days = Math.floor(diffInMinutes / 1440);
        timeString = `${days} day${days > 1 ? 's' : ''} ago`;
      }

      return {
        icon: index % 3 === 0 ? QrCodeIcon : index % 3 === 1 ? TrendingUp : Activity,
        iconColor: index % 3 === 0 ? "bg-blue-100 text-blue-600" : 
                   index % 3 === 1 ? "bg-green-100 text-green-600" : "bg-purple-100 text-purple-600",
        title: `QR scan from ${scan.country || 'Unknown'}`,
        description: `${scan.qrCodeName} • ${scan.device || scan.browser || 'Unknown device'}`,
        time: timeString,
      };
    });

    return activities;
  };

  const realActivities = generateRealActivities();

  const StatCard = ({ 
    title, 
    value, 
    change, 
    icon: Icon, 
    iconColor,
    isLoading 
  }: {
    title: string;
    value: string | number;
    change?: string;
    icon: any;
    iconColor: string;
    isLoading?: boolean;
  }) => (
    <Card className="card-hover">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-muted-foreground text-sm">{title}</p>
            <div className="text-3xl font-bold text-foreground" data-testid={`stat-${title.toLowerCase().replace(/ /g, '-')}`}>
              {isLoading ? (
                <div className="h-8 w-20 bg-muted rounded loading-skeleton" />
              ) : (
                typeof value === 'number' ? value.toLocaleString() : value
              )}
            </div>
            {change && !isLoading && (
              <p className={`text-sm mt-1 flex items-center ${
                change.includes('+') ? 'text-emerald-600' : 'text-orange-600'
              }`}>
                {change.includes('+') ? (
                  <ArrowUp className="w-3 h-3 mr-1" />
                ) : (
                  <ArrowDown className="w-3 h-3 mr-1" />
                )}
                {change}
              </p>
            )}
          </div>
          <div className={`w-12 h-12 ${iconColor} rounded-lg flex items-center justify-center`}>
            <Icon className="text-xl" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const fallbackActivities = [
    {
      icon: QrCodeIcon,
      iconColor: "bg-blue-100 text-blue-600",
      title: t('dashboard.activity.qr_created'),
      description: t('dashboard.activity.product_landing'),
      time: t('dashboard.time.hours_ago_2'),
    },
    {
      icon: TrendingUp,
      iconColor: "bg-green-100 text-green-600",
      title: t('dashboard.activity.high_scan'),
      description: t('dashboard.activity.contact_card_scans'),
      time: t('dashboard.time.hours_ago_3'),
    },
    {
      icon: Activity,
      iconColor: "bg-purple-100 text-purple-600",
      title: t('dashboard.activity.qr_updated'),
      description: t('dashboard.activity.event_registration'),
      time: t('dashboard.time.day_ago'),
    },
  ];

  const activitiesToShow = realActivities.length > 0 ? realActivities : fallbackActivities;

  return (
    <div className="h-full flex flex-col">
      <Header 
        title={t("dashboard.title")} 
        description={t("dashboard.description")} 
      />
      
      <main className="flex-1 overflow-auto p-6">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard
            title={t('dashboard.total_qr_codes')}
            value={stats.totalQrCodes}
            change={stats.totalQrCodes > 0 ? calculateChange(stats.totalQrCodes, 'qr') : undefined}
            icon={QrCodeIcon}
            iconColor="bg-blue-100 text-blue-600"
            isLoading={statsLoading}
          />
          <StatCard
            title={t('dashboard.total_scans')}
            value={stats.totalScans}
            change={stats.totalScans > 0 ? calculateChange(stats.totalScans, 'scans') : undefined}
            icon={TrendingUp}
            iconColor="bg-green-100 text-green-600"
            isLoading={statsLoading}
          />
          <StatCard
            title={t('dashboard.this_month')}
            value={stats.monthlyScans}
            change={stats.monthlyScans > 0 ? calculateChange(stats.monthlyScans, 'monthly') : undefined}
            icon={Calendar}
            iconColor="bg-purple-100 text-purple-600"
            isLoading={statsLoading}
          />
          <StatCard
            title={t('dashboard.remaining_quota')}
            value={stats.remainingQuota}
            change={stats.remainingQuota <= 3 ? t('dashboard.running_low') : undefined}
            icon={Battery}
            iconColor={stats.remainingQuota <= 3 ? "bg-orange-100 text-orange-600" : "bg-gray-100 text-gray-600"}
            isLoading={statsLoading}
          />
        </div>

        {/* Charts Section */}
        <div className="mb-8">
          <ScanAnalyticsChart />
        </div>

        {/* Recent QR Codes & Activity */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Recent QR Codes */}
          <div className="xl:col-span-2">
            <Card>
              <div className="p-6 border-b border-border">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-foreground">{t('dashboard.recent_qr_codes')}</h3>
                  <Badge variant="outline" data-testid="view-all-link">
                    {t('dashboard.view_all')}
                  </Badge>
                </div>
              </div>
              <div className="p-6">
                <QRCodeTable qrCodes={recentQrCodes} isLoading={qrCodesLoading} />
              </div>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Activation Key Form */}
            <ActivationKeyForm />

            {/* Recent Activity */}
            <Card>
              <div className="p-6 border-b border-border">
                <h3 className="text-lg font-semibold text-foreground">{t('dashboard.recent_activity')}</h3>
              </div>
              <div className="p-6 space-y-4">
                {scansLoading ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-start space-x-3">
                        <div className="w-8 h-8 bg-muted rounded-full loading-skeleton" />
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-muted rounded loading-skeleton" />
                          <div className="h-3 bg-muted rounded w-3/4 loading-skeleton" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <>
                    {activitiesToShow.map((activity, index) => (
                      <div key={index} className="flex items-start space-x-3">
                        <div className={`w-8 h-8 ${activity.iconColor} rounded-full flex items-center justify-center flex-shrink-0`}>
                          <activity.icon className="text-sm" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-foreground">{activity.title}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {activity.description} • {activity.time}
                          </p>
                        </div>
                      </div>
                    ))}
                    {activitiesToShow.length === 0 && !scansLoading && (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground text-sm">No recent activity</p>
                        <p className="text-muted-foreground text-xs mt-1">Create and share QR codes to see activity</p>
                      </div>
                    )}
                  </>
                )}
              </div>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
