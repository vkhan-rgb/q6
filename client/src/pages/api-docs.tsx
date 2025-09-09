import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Copy, Code, User, QrCode, BarChart3, Key, Bell, Shield, AlertTriangle, ChevronLeft, ChevronRight, FileText, Palette } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useLanguage } from "@/contexts/language-provider";
import { useState } from "react";

// Enhanced interfaces for detailed API documentation
interface ApiParameter {
  name: string;
  type: string;
  required: boolean;
  description: string;
  example?: string;
}

interface ApiResponse {
  statusCode: number;
  description: string;
  example: object;
}

interface ApiEndpoint {
  method: string;
  path: string;
  description: string;
  curl: string;
  requestBody?: {
    description: string;
    example: object;
    parameters?: ApiParameter[];
  };
  responses: ApiResponse[];
  notes?: string[];
}

interface ApiSection {
  id: string;
  title: string;
  icon: any;
  description: string;
  content: {
    overview?: string;
    endpoints?: ApiEndpoint[];
    additionalInfo?: {
      title: string;
      content: string | object;
      type: 'text' | 'code' | 'list' | 'table';
    }[];
  };
  note?: string;
}

// Paginated API Documentation Sections
const generateApiSections = (token: string | null, t: (key: string) => string): ApiSection[] => [
  // Section 1: Overview & Authentication
  {
    id: "overview",
    title: `🔐 ${t('docs.pagination.overview')} & ${t('docs.pagination.authentication')}`,
    icon: Code,
    description: t('docs.auth.description'),
    content: {
      overview: t('docs.auth.description'),
      additionalInfo: [
        {
          title: t('docs.auth.title'),
          content: `Authorization: Bearer ${token || 'YOUR_JWT_TOKEN'}`,
          type: 'code'
        },
        {
          title: t('docs.auth.note'),
          content: t('docs.auth.note'),
          type: 'text'
        }
      ]
    }
  },
  
  // Section 2: User Authentication & Management
  {
    id: "user-auth",
    title: `👤 ${t('docs.pagination.user_auth')}`,
    icon: User,
    description: t('docs.user_auth.description'),
    content: {
      endpoints: [
        {
          method: "POST",
          path: "/api/auth/register",
          description: t('docs.endpoints.register'),
          curl: `curl -X POST "${window.location.origin}/api/auth/register" \\
  -H "Content-Type: application/json" \\
  -d '{
    "fullName": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'`,
          requestBody: {
            description: "User registration data",
            example: {
              fullName: "John Doe",
              email: "john@example.com",
              password: "password123"
            },
            parameters: [
              { name: "fullName", type: "string", required: true, description: "User's full name" },
              { name: "email", type: "string", required: true, description: "Valid email address" },
              { name: "password", type: "string", required: true, description: "Password (minimum 6 characters)" }
            ]
          },
          responses: [
            {
              statusCode: 200,
              description: "Success - User created and authenticated",
              example: {
                user: {
                  id: "user-id",
                  fullName: "John Doe",
                  email: "john@example.com",
                  role: "user",
                  qrCodeQuota: 10,
                  usedQuota: 0,
                  createdAt: "2024-01-01T00:00:00Z"
                },
                token: "jwt-token-string"
              }
            },
            {
              statusCode: 400,
              description: "Bad Request - Validation error or email already exists",
              example: {
                message: "Email already exists",
                error: "Validation failed"
              }
            }
          ]
        },
        {
          method: "POST",
          path: "/api/auth/login",
          description: t('docs.endpoints.login'),
          curl: `curl -X POST "${window.location.origin}/api/auth/login" \\
  -H "Content-Type: application/json" \\
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'`,
          requestBody: {
            description: "User login credentials",
            example: {
              email: "john@example.com",
              password: "password123"
            },
            parameters: [
              { name: "email", type: "string", required: true, description: "User's email address" },
              { name: "password", type: "string", required: true, description: "User's password" }
            ]
          },
          responses: [
            {
              statusCode: 200,
              description: "Success - User authenticated",
              example: {
                user: {
                  id: "user-id",
                  fullName: "John Doe",
                  email: "john@example.com",
                  role: "user",
                  qrCodeQuota: 10,
                  usedQuota: 2,
                  createdAt: "2024-01-01T00:00:00Z"
                },
                token: "jwt-token-string"
              }
            },
            {
              statusCode: 401,
              description: "Unauthorized - Invalid credentials",
              example: {
                message: "Invalid credentials",
                error: "Authentication failed"
              }
            }
          ]
        },
        {
          method: "GET",
          path: "/api/auth/me",
          description: t('docs.endpoints.me'),
          curl: `curl -X GET "${window.location.origin}/api/auth/me" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
          responses: [
            {
              statusCode: 200,
              description: "Success - Current user information",
              example: {
                user: {
                  id: "user-id",
                  fullName: "John Doe",
                  email: "john@example.com",
                  role: "user",
                  qrCodeQuota: 10,
                  usedQuota: 2,
                  createdAt: "2024-01-01T00:00:00Z"
                }
              }
            }
          ]
        }
      ]
    }
  },

  // Section 3: QR Code Management with Comprehensive Styling
  {
    id: "qr-codes",
    title: `🎯 ${t('docs.pagination.qr_codes')}`,
    icon: QrCode,
    description: t('docs.qr_management.description'),
    content: {
      endpoints: [
        {
          method: "POST",
          path: "/api/qr-codes",
          description: t('docs.endpoints.create_qr_code'),
          curl: `curl -X POST "${window.location.origin}/api/qr-codes" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}" \\
  -d '{
    "name": "My Styled QR Code",
    "destinationUrl": "https://example.com",
    "category": "marketing",
    "dotsColor": "#2563eb",
    "dotsType": "rounded",
    "backgroundColorSolid": "#ffffff"
  }'`,
          requestBody: {
            description: "QR Code creation with full styling options",
            example: {
              // Required fields
              name: "My QR Code",
              destinationUrl: "https://example.com",
              
              // Optional styling
              category: "marketing",
              dotsColor: "#2563eb",
              dotsType: "rounded",
              backgroundColorSolid: "#ffffff",
              cornerSquareColor: "#1e40af",
              cornerSquareType: "extra-rounded",
              logoSize: 40,
              errorCorrectionLevel: "M"
            },
            parameters: [
              { name: "name", type: "string", required: true, description: "QR code name for identification" },
              { name: "destinationUrl", type: "string", required: true, description: "URL where QR code redirects" },
              { name: "category", type: "string", required: false, description: "Category for organization" },
              { name: "dotsColor", type: "string", required: false, description: "Color of QR code dots (hex color)" },
              { name: "dotsType", type: "string", required: false, description: "Dot style: square, rounded, classy, classy-rounded, extra-rounded, dots" },
              { name: "backgroundColorSolid", type: "string", required: false, description: "Solid background color (hex)" },
              { name: "cornerSquareType", type: "string", required: false, description: "Corner square style: square, extra-rounded, dot" },
              { name: "logoSize", type: "number", required: false, description: "Logo size percentage (0-100)" },
              { name: "errorCorrectionLevel", type: "string", required: false, description: "Error correction: L, M, Q, H" }
            ]
          },
          responses: [
            {
              statusCode: 200,
              description: "Success - QR Code created",
              example: {
                id: "8f089b00-5430-4230-b413-d100649827d8",
                userId: "fc1bf65b-7442-456c-a39f-a27585401ff5", 
                name: "My QR Code",
                destinationUrl: "https://example.com",
                shortCode: "8f089b00",
                category: "website",
                scanCount: 0,
                isActive: true,
                createdAt: "2024-01-01T00:00:00Z",
                updatedAt: "2024-01-01T00:00:00Z"
              }
            }
          ]
        },
        {
          method: "GET",
          path: "/api/qr-codes",
          description: t('docs.endpoints.get_qr_codes'),
          curl: `curl -X GET "${window.location.origin}/api/qr-codes" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
          responses: [
            {
              statusCode: 200,
              description: "Success - List of user's QR codes",
              example: [
                {
                  id: "8f089b00-5430-4230-b413-d100649827d8",
                  name: "My QR Code",
                  destinationUrl: "https://example.com",
                  shortCode: "8f089b00", 
                  scanCount: 42,
                  isActive: true,
                  createdAt: "2024-01-01T00:00:00Z"
                }
              ]
            }
          ]
        }
      ],
      additionalInfo: [
        {
          title: "QR Code Styling Guide",
          content: {
            dotTypes: {
              square: "Standard square dots - classic QR appearance",
              rounded: "Rounded corner dots - softer appearance", 
              classy: "Elegant rectangular style - stretched dots",
              "classy-rounded": "Elegant style with rounded corners",
              "extra-rounded": "Maximum dot rounding - very soft organic look",
              dots: "Circular dots - fully round elements"
            },
            cornerTypes: {
              square: "Standard square corners - classic strict appearance",
              "extra-rounded": "Heavily rounded corners - soft modern style", 
              dot: "Circular corner squares - unique round 'eyes'"
            },
            errorLevels: {
              L: "Low (~7% data recovery capability)",
              M: "Medium (~15% recovery) - Default",
              Q: "Quartile (~25% recovery)",
              H: "High (~30% recovery)"
            }
          },
          type: 'table'
        }
      ]
    }
  },

  // Section 4: Analytics & Reporting
  {
    id: "analytics",
    title: `📊 ${t('docs.pagination.analytics')}`,
    icon: BarChart3,
    description: t('docs.analytics.description'),
    content: {
      endpoints: [
        {
          method: "GET",
          path: "/api/analytics/dashboard",
          description: t('docs.endpoints.dashboard'),
          curl: `curl -X GET "${window.location.origin}/api/analytics/dashboard" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
          responses: [
            {
              statusCode: 200,
              description: "Success - Overview statistics",
              example: {
                totalQrCodes: 5,
                totalScans: 142,
                monthlyScans: 89,
                remainingQuota: 5
              }
            }
          ]
        },
        {
          method: "GET",
          path: "/api/analytics/charts/:timeRange",
          description: t('docs.endpoints.charts'),
          curl: `curl -X GET "${window.location.origin}/api/analytics/charts/30d" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
          responses: [
            {
              statusCode: 200,
              description: "Success - Chart analytics data",
              example: {
                scanTrends: [
                  { date: "Jan 01", scans: 12 }
                ],
                deviceBreakdown: [
                  { device: "Mobile", count: 89, percentage: 62.7 }
                ],
                topQrCodes: [
                  { id: "qr-id", name: "My QR Code", scans: 45 }
                ]
              }
            }
          ]
        }
      ]
    }
  }
];

const generateApiCategories = (token: string | null, t: (key: string) => string) => [
  {
    id: "user-auth",
    title: `👤 ${t('docs.user_auth.title')}`,
    icon: User,
    description: t('docs.user_auth.description'),
    endpoints: [
      {
        method: "POST",
        path: "/api/auth/register",
        description: t('docs.endpoints.register'),
        curl: `curl -X POST "${window.location.origin}/api/auth/register" \\
  -H "Content-Type: application/json" \\
  -d '{
    "fullName": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'`,
      },
      {
        method: "POST",
        path: "/api/auth/login",
        description: t('docs.endpoints.login'),
        curl: `curl -X POST "${window.location.origin}/api/auth/login" \\
  -H "Content-Type: application/json" \\
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'`,
      },
      {
        method: "GET",
        path: "/api/auth/me",
        description: t('docs.endpoints.me'),
        curl: `curl -X GET "${window.location.origin}/api/auth/me" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "PUT",
        path: "/api/auth/profile",
        description: t('docs.endpoints.profile'),
        curl: `curl -X PUT "${window.location.origin}/api/auth/profile" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}" \\
  -d '{
    "fullName": "John Updated",
    "email": "john.updated@example.com"
  }'`,
      },
      {
        method: "PUT",
        path: "/api/auth/change-password",
        description: t('docs.endpoints.change_password'),
        curl: `curl -X PUT "${window.location.origin}/api/auth/change-password" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}" \\
  -d '{
    "currentPassword": "oldpassword",
    "newPassword": "newpassword123"
  }'`,
      },
      {
        method: "POST",
        path: "/api/auth/logout",
        description: t('docs.endpoints.logout'),
        curl: `curl -X POST "${window.location.origin}/api/auth/logout" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      }
    ]
  },
  {
    id: "qr-management",
    title: `🎯 ${t('docs.qr_management.title')}`,
    icon: QrCode,
    description: t('docs.qr_management.description'),
    endpoints: [
      {
        method: "GET",
        path: "/api/qr-codes",
        description: t('docs.endpoints.get_qr_codes'),
        curl: `curl -X GET "${window.location.origin}/api/qr-codes" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "POST",
        path: "/api/qr-codes",
        description: t('docs.endpoints.create_qr_code'),
        curl: `curl -X POST "${window.location.origin}/api/qr-codes" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}" \\
  -d '{
    "name": "My Styled QR Code",
    "destinationUrl": "https://example.com",
    "category": "marketing",
    "dotsColor": "#2563eb",
    "dotsType": "rounded",
    "backgroundColorSolid": "#ffffff",
    "cornerSquareColor": "#1e40af",
    "cornerSquareType": "extra-rounded",
    "logoSize": 40,
    "errorCorrectionLevel": "M"
  }'`,
      },
      {
        method: "PUT",
        path: "/api/qr-codes/:id",
        description: t('docs.endpoints.update_qr_code'),
        curl: `curl -X PUT "${window.location.origin}/api/qr-codes/QR_CODE_ID" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}" \\
  -d '{
    "name": "Updated QR Code",
    "destinationUrl": "https://new-url.com",
    "dotsColor": "#ef4444"
  }'`,
      },
      {
        method: "PATCH",
        path: "/api/qr-codes/:id",
        description: t('docs.endpoints.patch_qr_code'),
        curl: `curl -X PATCH "${window.location.origin}/api/qr-codes/QR_CODE_ID" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}" \\
  -d '{
    "name": "New Name Only"
  }'`,
      },
      {
        method: "DELETE",
        path: "/api/qr-codes/:id",
        description: t('docs.endpoints.delete_qr_code'),
        curl: `curl -X DELETE "${window.location.origin}/api/qr-codes/QR_CODE_ID" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "GET",
        path: "/qr/:shortCode",
        description: t('docs.endpoints.qr_redirect'),
        curl: `curl -X GET "${window.location.origin}/qr/SHORT_CODE"`,
      }
    ]
  },
  {
    id: "analytics",
    title: `📊 ${t('docs.analytics.title')}`,
    icon: BarChart3,
    description: t('docs.analytics.description'),
    endpoints: [
      {
        method: "GET",
        path: "/api/analytics/dashboard",
        description: t('docs.endpoints.dashboard'),
        curl: `curl -X GET "${window.location.origin}/api/analytics/dashboard" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "GET",
        path: "/api/analytics/charts/:timeRange",
        description: t('docs.endpoints.charts'),
        curl: `curl -X GET "${window.location.origin}/api/analytics/charts/30d" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "GET",
        path: "/api/analytics/qr-code/:id",
        description: t('docs.endpoints.qr_analytics'),
        curl: `curl -X GET "${window.location.origin}/api/analytics/qr-code/QR_CODE_ID" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "GET",
        path: "/api/analytics/scans/:timeRange",
        description: t('docs.endpoints.scans'),
        curl: `curl -X GET "${window.location.origin}/api/analytics/scans/7d?page=1&limit=50" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      }
    ]
  },
  {
    id: "activation-keys",
    title: `🔑 ${t('docs.activation_keys.title')}`,
    icon: Key,
    description: t('docs.activation_keys.description'),
    endpoints: [
      {
        method: "POST",
        path: "/api/activation-keys/use",
        description: t('docs.endpoints.use_key'),
        curl: `curl -X POST "${window.location.origin}/api/activation-keys/use" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}" \\
  -d '{
    "keyCode": "ABCD-1234-EFGH-5678"
  }'`,
      }
    ]
  },
  {
    id: "notifications",
    title: `📬 ${t('docs.notifications.title')}`,
    icon: Bell,
    description: t('docs.notifications.description'),
    endpoints: [
      {
        method: "GET",
        path: "/api/notifications",
        description: t('docs.endpoints.get_notifications'),
        curl: `curl -X GET "${window.location.origin}/api/notifications" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "POST",
        path: "/api/notifications/:id/read",
        description: t('docs.endpoints.read_notification'),
        curl: `curl -X POST "${window.location.origin}/api/notifications/NOTIFICATION_ID/read" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "POST",
        path: "/api/notifications/read-all",
        description: t('docs.endpoints.read_all_notifications'),
        curl: `curl -X POST "${window.location.origin}/api/notifications/read-all" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      }
    ]
  },
  {
    id: "admin-panel",
    title: `🛡️ ${t('docs.admin_panel.title')}`,
    icon: Shield,
    description: t('docs.admin_panel.description'),
    note: t('docs.admin_panel.note'),
    endpoints: [
      {
        method: "GET",
        path: "/api/admin/users",
        description: t('docs.endpoints.admin_users'),
        curl: `curl -X GET "${window.location.origin}/api/admin/users" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "PUT",
        path: "/api/admin/users/:userId",
        description: t('docs.endpoints.admin_update_user'),
        curl: `curl -X PUT "${window.location.origin}/api/admin/users/USER_ID" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}" \\
  -d '{
    "fullName": "Updated Name",
    "role": "admin",
    "qrCodeQuota": 50
  }'`,
      },
      {
        method: "DELETE",
        path: "/api/admin/users/:userId",
        description: t('docs.endpoints.admin_delete_user'),
        curl: `curl -X DELETE "${window.location.origin}/api/admin/users/USER_ID" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "POST",
        path: "/api/admin/users/:userId/reset-password",
        description: t('docs.endpoints.admin_reset_password'),
        curl: `curl -X POST "${window.location.origin}/api/admin/users/USER_ID/reset-password" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "GET",
        path: "/api/admin/activation-keys",
        description: t('docs.endpoints.admin_get_keys'),
        curl: `curl -X GET "${window.location.origin}/api/admin/activation-keys" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "POST",
        path: "/api/admin/activation-keys",
        description: t('docs.endpoints.admin_create_key'),
        curl: `curl -X POST "${window.location.origin}/api/admin/activation-keys" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}" \\
  -d '{
    "qrCodeQuantity": 25,
    "expiresAt": "2024-12-31T23:59:59Z"
  }'`,
      },
      {
        method: "POST",
        path: "/api/admin/notifications",
        description: t('docs.endpoints.admin_create_notification'),
        curl: `curl -X POST "${window.location.origin}/api/admin/notifications" \\
  -H "Content-Type: application/json" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}" \\
  -d '{
    "title": "System Maintenance",
    "message": "Scheduled maintenance tonight",
    "type": "warning",
    "isGlobal": true
  }'`,
      },
      {
        method: "DELETE",
        path: "/api/admin/notifications/:id",
        description: t('docs.endpoints.admin_delete_notification'),
        curl: `curl -X DELETE "${window.location.origin}/api/admin/notifications/NOTIFICATION_ID" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "GET",
        path: "/api/admin/stats",
        description: t('docs.endpoints.admin_stats'),
        curl: `curl -X GET "${window.location.origin}/api/admin/stats" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      }
    ]
  },
  {
    id: "admin-monitoring",
    title: `🚀 ${t('docs.admin_monitoring.title')}`,
    icon: AlertTriangle,
    description: t('docs.admin_monitoring.description'),
    note: t('docs.admin_monitoring.note'),
    endpoints: [
      {
        method: "GET",
        path: "/api/admin/activity-logs",
        description: t('docs.endpoints.admin_activity_logs'),
        curl: `curl -X GET "${window.location.origin}/api/admin/activity-logs?limit=100" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "GET",
        path: "/api/admin/sessions",
        description: t('docs.endpoints.admin_sessions'),
        curl: `curl -X GET "${window.location.origin}/api/admin/sessions" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      },
      {
        method: "GET",
        path: "/api/admin/admin-stats",
        description: t('docs.endpoints.admin_admin_stats'),
        curl: `curl -X GET "${window.location.origin}/api/admin/admin-stats" \\
  -H "Authorization: Bearer ${token || 'YOUR_TOKEN'}"`,
      }
    ]
  }
];

export default function APIDocs() {
  const { toast } = useToast();
  const { token } = useAuth();
  const { t } = useLanguage();
  const [currentSection, setCurrentSection] = useState(0);
  
  // Get the actual JWT token from localStorage as backup
  const actualToken = token || localStorage.getItem('token') || 'YOUR_JWT_TOKEN';
  const apiSections = generateApiSections(actualToken, t);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: t('docs.copied'),
      description: t('docs.curl_copied'),
    });
  };

  const getMethodColor = (method: string) => {
    switch (method) {
      case "GET":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "POST":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "PUT":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      case "PATCH":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
      case "DELETE":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200";
    }
  };

  const renderAdditionalInfo = (info: any) => {
    if (info.type === 'code') {
      return (
        <div className="bg-gray-900 dark:bg-gray-950 text-gray-100 rounded-lg p-4 overflow-x-auto">
          <pre className="text-sm">
            <code>{info.content}</code>
          </pre>
        </div>
      );
    }
    
    if (info.type === 'table' && typeof info.content === 'object') {
      return (
        <div className="space-y-4">
          {Object.entries(info.content).map(([category, items]: [string, any]) => (
            <div key={category}>
              <h5 className="font-semibold mb-2 capitalize">{category.replace(/([A-Z])/g, ' $1').trim()}</h5>
              <ul className="text-sm text-muted-foreground space-y-1">
                {Object.entries(items).map(([key, value]) => (
                  <li key={key}>
                    <code className="bg-muted px-1 rounded">{key}</code> - {value as string}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      );
    }
    
    return <p className="text-muted-foreground">{info.content}</p>;
  };

  const currentSectionData = apiSections[currentSection];
  
  return (
    <div className="h-full flex flex-col">
      <Header 
        title={t("docs.title")} 
        description={t("docs.description")} 
      />
      
      <main className="flex-1 overflow-auto p-6">
        <div className="max-w-5xl">
          {/* Pagination Navigation */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentSection(Math.max(0, currentSection - 1))}
                    disabled={currentSection === 0}
                    data-testid="previous-section"
                  >
                    <ChevronLeft className="w-4 h-4 mr-2" />
                    {t('docs.pagination.previous')}
                  </Button>
                  
                  <span className="text-sm text-muted-foreground">
                    {t('docs.pagination.section').replace('{current}', String(currentSection + 1)).replace('{total}', String(apiSections.length))}
                  </span>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentSection(Math.min(apiSections.length - 1, currentSection + 1))}
                    disabled={currentSection === apiSections.length - 1}
                    data-testid="next-section"
                  >
                    {t('docs.pagination.next')}
                    <ChevronRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
                
                <div className="flex items-center space-x-2">
                  {apiSections.map((section, index) => (
                    <Button
                      key={section.id}
                      variant={index === currentSection ? "default" : "ghost"}
                      size="sm"
                      onClick={() => setCurrentSection(index)}
                      className="h-8"
                      data-testid={`section-${section.id}`}
                    >
                      <section.icon className="w-3 h-3" />
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Current Section Content */}
          <Card className="overflow-hidden">
            <CardHeader className="bg-muted/30">
              <CardTitle className="flex items-center space-x-3">
                <currentSectionData.icon className="w-6 h-6 text-primary" />
                <span>{currentSectionData.title}</span>
              </CardTitle>
              <p className="text-muted-foreground">{currentSectionData.description}</p>
              {currentSectionData.note && (
                <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 rounded-lg p-3 mt-2">
                  <p className="text-sm text-amber-800 dark:text-amber-200">
                    <strong>{currentSectionData.note}</strong>
                  </p>
                </div>
              )}
            </CardHeader>
            
            <CardContent className="p-6">
              {/* Overview Text */}
              {currentSectionData.content.overview && (
                <div className="mb-6 p-4 bg-muted/50 rounded-lg">
                  <p className="text-muted-foreground">{currentSectionData.content.overview}</p>
                </div>
              )}

              {/* Additional Info Sections */}
              {currentSectionData.content.additionalInfo && (
                <div className="space-y-6 mb-8">
                  {currentSectionData.content.additionalInfo.map((info, index) => (
                    <div key={index}>
                      <h4 className="font-semibold mb-3 flex items-center">
                        {info.type === 'code' ? <Code className="w-4 h-4 mr-2" /> : 
                         info.type === 'table' ? <FileText className="w-4 h-4 mr-2" /> :
                         <FileText className="w-4 h-4 mr-2" />}
                        {info.title}
                      </h4>
                      {renderAdditionalInfo(info)}
                    </div>
                  ))}
                </div>
              )}

              {/* Endpoints for Current Section */}
              {currentSectionData.content.endpoints && (
                <div className="space-y-6">
                  {currentSectionData.content.endpoints.map((endpoint, endpointIndex) => (
                    <div key={endpointIndex} className="border rounded-lg p-6">
                      {/* Endpoint Header */}
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <Badge className={getMethodColor(endpoint.method)}>
                            {endpoint.method}
                          </Badge>
                          <code className="text-sm font-mono bg-muted px-2 py-1 rounded">
                            {endpoint.path}
                          </code>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(endpoint.curl)}
                          data-testid={`copy-curl-${currentSection}-${endpointIndex}`}
                        >
                          <Copy className="w-4 h-4" />
                        </Button>
                      </div>
                      
                      <p className="text-muted-foreground mb-4">{endpoint.description}</p>

                      {/* Request/Response Details */}
                      <Tabs defaultValue="curl" className="w-full">
                        <TabsList className="mb-4">
                          <TabsTrigger value="curl">cURL</TabsTrigger>
                          {endpoint.requestBody && <TabsTrigger value="request">Request</TabsTrigger>}
                          <TabsTrigger value="response">Response</TabsTrigger>
                        </TabsList>
                        
                        <TabsContent value="curl">
                          <div className="bg-gray-900 dark:bg-gray-950 text-gray-100 rounded-lg p-4 overflow-x-auto">
                            <pre className="text-sm whitespace-pre-wrap break-all">
                              <code className="break-all">{endpoint.curl}</code>
                            </pre>
                          </div>
                        </TabsContent>
                        
                        {endpoint.requestBody && (
                          <TabsContent value="request">
                            <div className="space-y-4">
                              <p className="text-sm text-muted-foreground">{endpoint.requestBody.description}</p>
                              
                              {endpoint.requestBody.parameters && (
                                <div className="border rounded p-4 bg-muted/20">
                                  <h6 className="font-medium mb-2">Parameters</h6>
                                  <div className="space-y-2">
                                    {endpoint.requestBody.parameters.map((param, paramIndex) => (
                                      <div key={paramIndex} className="flex justify-between text-sm">
                                        <span>
                                          <code className="bg-muted px-1 rounded">{param.name}</code>
                                          <span className="text-muted-foreground ml-2">{param.type}</span>
                                          {param.required && <span className="text-red-500 ml-1">*</span>}
                                        </span>
                                        <span className="text-muted-foreground">{param.description}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                              
                              <div className="bg-gray-900 dark:bg-gray-950 text-gray-100 rounded-lg p-4 overflow-x-auto">
                                <pre className="text-sm">
                                  <code>{JSON.stringify(endpoint.requestBody.example, null, 2)}</code>
                                </pre>
                              </div>
                            </div>
                          </TabsContent>
                        )}
                        
                        <TabsContent value="response">
                          <div className="space-y-4">
                            {endpoint.responses.map((response, responseIndex) => (
                              <div key={responseIndex} className="border rounded p-4">
                                <div className="flex items-center space-x-2 mb-3">
                                  <Badge variant={response.statusCode === 200 ? "default" : "destructive"}>
                                    {response.statusCode}
                                  </Badge>
                                  <span className="text-sm font-medium">{response.description}</span>
                                </div>
                                <div className="bg-gray-900 dark:bg-gray-950 text-gray-100 rounded-lg p-4 overflow-x-auto">
                                  <pre className="text-sm">
                                    <code>{JSON.stringify(response.example, null, 2)}</code>
                                  </pre>
                                </div>
                              </div>
                            ))}
                          </div>
                        </TabsContent>
                      </Tabs>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
