import { 
  Sidebar, 
  SidebarContent, 
  SidebarGroup, 
  SidebarGroupContent, 
  SidebarGroupLabel, 
  SidebarHeader,
  SidebarMenu, 
  SidebarMenuButton, 
  SidebarMenuItem,
  SidebarFooter
} from "@/components/ui/sidebar";
import { 
  LayoutDashboard, 
  Users, 
  HandCoins, 
  FileText, 
  LogOut,
  UserCog,
  ShieldCheck,
  Building,
  Wallet,
  Receipt,
  Users2,
  BarChart3
} from "lucide-react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

export function AppSidebar() {
  const [location] = useLocation();
  const { logoutMutation, user } = useAuth();

  const menuItems = [
    { title: "Dashboard", icon: LayoutDashboard, url: "/" },
    { title: "Contribuições", icon: BarChart3, url: "/contributions-dashboard" },
    { title: "Membros", icon: Users, url: "/members", roles: ["admin", "secretaria", "viewer"] },
    { title: "Reg. Contribuições", icon: HandCoins, url: "/contributions", roles: ["admin", "tesouraria", "viewer"] },
    { title: "Caixa", icon: Wallet, url: "/cash", roles: ["admin", "tesouraria", "viewer"] },
    { title: "Relatórios", icon: FileText, url: "/reports", roles: ["admin", "secretaria", "tesouraria", "viewer"] },
  ];

  const configItems = [
    { title: "Utilizadores", icon: Users2, url: "/users", roles: ["admin"] },
    { title: "Tipos de Membros", icon: UserCog, url: "/config/member-types", roles: ["admin"] },
    { title: "Pastores", icon: ShieldCheck, url: "/config/pastores", roles: ["admin"] },
    { title: "Ofícios", icon: Building, url: "/config/officios", roles: ["admin"] },
    { title: "Tipos de Despesa", icon: Receipt, url: "/config/expense-types", roles: ["admin", "tesouraria"] },
  ];

  const filteredMenuItems = menuItems.filter(item => !item.roles || (user && item.roles.includes(user.role)));
  const filteredConfigItems = configItems.filter(item => !item.roles || (user && item.roles.includes(user.role)));

  return (
    <Sidebar>
      <SidebarHeader className="p-4 border-b">
        <div className="flex items-center gap-2 font-bold text-xl text-primary">
          <HandCoins className="h-6 w-6" />
          <span>Igreja Gestão</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Menu Principal</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {filteredMenuItems.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton 
                    asChild 
                    isActive={location === item.url}
                    tooltip={item.title}
                  >
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {filteredConfigItems.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel>Configurações</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {filteredConfigItems.map((item) => (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton 
                      asChild 
                      isActive={location === item.url}
                      tooltip={item.title}
                    >
                      <Link href={item.url}>
                        <item.icon className="h-4 w-4" />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
      <SidebarFooter className="p-4 border-t">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex flex-col">
            <span className="text-sm font-medium truncate">{user?.fullName}</span>
            <span className="text-xs text-muted-foreground capitalize">{user?.role}</span>
          </div>
        </div>
        <Button 
          variant="outline" 
          className="w-full justify-start gap-2" 
          onClick={() => logoutMutation.mutate()}
          disabled={logoutMutation.isPending}
        >
          <LogOut className="h-4 w-4" />
          Sair
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
