import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { formatDistanceToNow } from "@/lib/utils";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Activity, 
  Clock, 
  Monitor, 
  Search,
  Shield,
  Users,
  Globe,
  Smartphone,
  Filter
} from "lucide-react";
import { useLanguage } from "@/contexts/language-provider";

interface AdminActivityLog {
  id: string;
  adminId: string;
  adminName: string;
  adminEmail: string;
  sessionId: string;
  action: string;
  targetType: string;
  targetId?: string;
  details: any;
  ipAddress: string;
  userAgent: string;
  createdAt: string;
}

interface AdminSession {
  id: string;
  adminId: string;
  sessionToken: string;
  ipAddress: string;
  userAgent: string;
  country?: string;
  city?: string;
  device: string;
  browser: string;
  os: string;
  isActive: boolean;
  lastActivity: string;
  createdAt: string;
}

interface AdminStats {
  totalSessions: number;
  activeSessions: number;
  recentActivities: number;
  uniqueAdmins: number;
}

export function AdminActivityMonitoring() {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [limit, setLimit] = useState(50);

  const { data: activityLogs = [], isLoading: logsLoading, refetch: refetchLogs } = useQuery<AdminActivityLog[]>({
    queryKey: ["/api/admin/activity-logs", { limit }],
    queryFn: async () => {
      const response = await fetch(`/api/admin/activity-logs?limit=${limit}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (!response.ok) throw new Error('Failed to fetch activity logs');
      return response.json();
    }
  });

  const { data: sessions = [], isLoading: sessionsLoading, refetch: refetchSessions } = useQuery<AdminSession[]>({
    queryKey: ["/api/admin/sessions"],
    queryFn: async () => {
      const response = await fetch('/api/admin/sessions', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (!response.ok) throw new Error('Failed to fetch admin sessions');
      return response.json();
    }
  });

  const { data: adminStats, isLoading: statsLoading } = useQuery<AdminStats>({
    queryKey: ["/api/admin/admin-stats"],
    queryFn: async () => {
      const response = await fetch('/api/admin/admin-stats', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (!response.ok) throw new Error('Failed to fetch admin stats');
      return response.json();
    }
  });

  // Filter activity logs
  const filteredLogs = activityLogs.filter(log => {
    const matchesSearch = log.adminName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         log.adminEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         log.targetType?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesAction = actionFilter === "all" || log.action === actionFilter;
    
    return matchesSearch && matchesAction;
  });

  const getActionBadgeVariant = (action: string) => {
    switch (action) {
      case 'login': return 'default';
      case 'logout': return 'secondary';
      case 'create': return 'default';
      case 'update': return 'secondary';
      case 'delete': return 'destructive';
      case 'view': return 'outline';
      case 'reset_password': return 'destructive';
      default: return 'outline';
    }
  };

  const getResourceIcon = (resource: string) => {
    switch (resource) {
      case 'users': return Users;
      case 'activation_keys': return Shield;
      case 'notifications': return Globe;
      case 'auth': return Activity;
      default: return Activity;
    }
  };

  const StatCard = ({ 
    title, 
    value, 
    icon: Icon, 
    iconColor,
    isLoading 
  }: {
    title: string;
    value: number;
    icon: any;
    iconColor: string;
    isLoading: boolean;
  }) => (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-muted-foreground text-sm">{title}</div>
            <div className="text-2xl font-bold text-foreground">
              {isLoading ? (
                <div className="h-6 w-16 bg-muted rounded loading-skeleton" />
              ) : (
                value.toLocaleString()
              )}
            </div>
          </div>
          <div className={`w-10 h-10 ${iconColor} rounded-lg flex items-center justify-center`}>
            <Icon className="text-lg" />
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Admin Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title={t("admin.total_sessions")}
          value={adminStats?.totalSessions || 0}
          icon={Monitor}
          iconColor="bg-blue-100 text-blue-600"
          isLoading={statsLoading}
        />
        <StatCard
          title={t("admin.active_sessions")}
          value={adminStats?.activeSessions || 0}
          icon={Activity}
          iconColor="bg-green-100 text-green-600"
          isLoading={statsLoading}
        />
        <StatCard
          title={t("admin.recent_activities")}
          value={adminStats?.recentActivities || 0}
          icon={Clock}
          iconColor="bg-purple-100 text-purple-600"
          isLoading={statsLoading}
        />
        <StatCard
          title={t("admin.unique_admins")}
          value={adminStats?.uniqueAdmins || 0}
          icon={Users}
          iconColor="bg-orange-100 text-orange-600"
          isLoading={statsLoading}
        />
      </div>

      <Tabs defaultValue="activity" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="activity">{t("admin.activity_logs")}</TabsTrigger>
          <TabsTrigger value="sessions">{t("admin.active_sessions")}</TabsTrigger>
        </TabsList>
        
        <TabsContent value="activity" className="space-y-4">
          {/* Filters */}
          <div className="flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px]">
              <Label htmlFor="search">{t("admin.search")}</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  id="search"
                  placeholder={t("admin.search_placeholder")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div className="min-w-[120px]">
              <Label htmlFor="action-filter">{t("admin.action")}</Label>
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger id="action-filter">
                  <SelectValue placeholder={t("admin.all_actions")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{t("admin.all_actions")}</SelectItem>
                  <SelectItem value="login">{t("admin.login")}</SelectItem>
                  <SelectItem value="logout">{t("admin.logout")}</SelectItem>
                  <SelectItem value="create">{t("admin.create")}</SelectItem>
                  <SelectItem value="update">{t("admin.update")}</SelectItem>
                  <SelectItem value="delete">{t("admin.delete")}</SelectItem>
                  <SelectItem value="view">{t("admin.view")}</SelectItem>
                  <SelectItem value="reset_password">{t("admin.reset_password")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="min-w-[100px]">
              <Label htmlFor="limit">{t("admin.limit")}</Label>
              <Select value={limit.toString()} onValueChange={(value) => setLimit(parseInt(value))}>
                <SelectTrigger id="limit">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="25">25</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                  <SelectItem value="200">200</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button onClick={() => { refetchLogs(); refetchSessions(); }} variant="outline">
              <Activity className="w-4 h-4 mr-2" />
              {t("admin.refresh")}
            </Button>
          </div>

          {/* Activity Logs Table */}
          <Card>
            <CardHeader>
              <CardTitle>{t("admin.activity_logs_count").replace("{count}", filteredLogs.length.toString())}</CardTitle>
            </CardHeader>
            <CardContent>
              {logsLoading ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-12 bg-muted rounded loading-skeleton" />
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("admin.admin")}</TableHead>
                        <TableHead>{t("admin.action")}</TableHead>
                        <TableHead>{t("admin.resource")}</TableHead>
                        <TableHead>{t("admin.details")}</TableHead>
                        <TableHead>{t("admin.ip_address")}</TableHead>
                        <TableHead>{t("admin.time")}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredLogs.map((log) => {
                        const ResourceIcon = getResourceIcon(log.targetType || 'unknown');
                        return (
                          <TableRow key={log.id}>
                            <TableCell>
                              <div>
                                <div className="font-medium">{log.adminName}</div>
                                <div className="text-sm text-muted-foreground">{log.adminEmail}</div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant={getActionBadgeVariant(log.action)}>
                                {log.action.replace('_', ' ')}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <ResourceIcon className="w-4 h-4 text-muted-foreground" />
                                {log.targetType?.replace('_', ' ') || 'N/A'}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="space-y-1">
                                {log.details?.device && (
                                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                    <Smartphone className="w-3 h-3" />
                                    {log.details.device} • {log.details.browser} • {log.details.os}
                                  </div>
                                )}
                                {log.details?.method && (
                                  <div className="text-sm text-muted-foreground">
                                    {log.details.method} {log.details.path}
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {log.ipAddress}
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              <div className="space-y-1">
                                <div>{format(new Date(log.createdAt), 'MMM dd, HH:mm')}</div>
                                <div className="text-xs">{formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}</div>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                  
                  {filteredLogs.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>{t("admin.no_activity_logs")}</p>
                      {searchQuery && <p className="text-sm">{t("admin.adjust_search_criteria")}</p>}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sessions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t("admin.active_sessions")} ({sessions.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {sessionsLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-16 bg-muted rounded loading-skeleton" />
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("admin.admin")}</TableHead>
                        <TableHead>{t("admin.device_info")}</TableHead>
                        <TableHead>{t("admin.location")}</TableHead>
                        <TableHead>{t("admin.ip_address")}</TableHead>
                        <TableHead>{t("admin.last_activity")}</TableHead>
                        <TableHead>{t("admin.session_started")}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sessions.map((session) => (
                        <TableRow key={session.id}>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                              <div>Session {session.id.slice(0, 8)}</div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <Smartphone className="w-4 h-4 text-muted-foreground" />
                                <span>{session.device}</span>
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {session.browser} on {session.os}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              {session.city ? `${session.city}, ${session.country}` : 'Unknown'}
                            </div>
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {session.ipAddress}
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div>{format(new Date(session.lastActivity), 'MMM dd, HH:mm')}</div>
                              <div className="text-xs text-muted-foreground">
                                {formatDistanceToNow(new Date(session.lastActivity), { addSuffix: true })}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1">
                              <div>{format(new Date(session.createdAt), 'MMM dd, HH:mm')}</div>
                              <div className="text-xs text-muted-foreground">
                                {formatDistanceToNow(new Date(session.createdAt), { addSuffix: true })}
                              </div>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  
                  {sessions.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Monitor className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>{t("admin.no_active_sessions")}</p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}