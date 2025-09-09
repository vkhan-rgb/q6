import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface SidebarNavigationItem {
  id: string;
  title: string;
  icon: string;
}

interface SidebarNavigationProps {
  items: SidebarNavigationItem[];
  className?: string;
}

export function SidebarNavigation({ items, className }: SidebarNavigationProps) {
  const [activeSection, setActiveSection] = useState<string>("");

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 200; // Увеличил offset для лучшего определения
      
      // Find the current section based on scroll position
      for (let i = items.length - 1; i >= 0; i--) {
        const item = items[i];
        const element = document.getElementById(item.id);
        if (element) {
          const rect = element.getBoundingClientRect();
          const elementTop = window.pageYOffset + rect.top;
          
          if (scrollPosition >= elementTop - 200) { // Увеличил зону активации
            setActiveSection(item.id);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll(); // Set initial active section
    
    return () => window.removeEventListener("scroll", handleScroll);
  }, [items]);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      const yOffset = -120; // Увеличенный offset для header и отступа
      const rect = element.getBoundingClientRect();
      const y = window.pageYOffset + rect.top + yOffset;
      
      window.scrollTo({ 
        top: y, 
        behavior: "smooth" 
      });
      
      // Обновляем активный раздел сразу для лучшего UX
      setTimeout(() => setActiveSection(sectionId), 100);
    } else {
      console.warn(`Element with id "${sectionId}" not found`);
    }
  };

  return (
    <div className={cn("fixed right-6 top-24 z-40 w-72", className)}>
      <div className="bg-background/95 backdrop-blur-sm border border-border rounded-xl shadow-lg overflow-hidden">
        <div className="px-4 py-3 border-b border-border bg-muted/30">
          <h3 className="text-sm font-semibold text-foreground">
            📖 Содержание
          </h3>
        </div>
        <nav className="p-2 max-h-[calc(100vh-200px)] overflow-y-auto">
          <div className="space-y-1">
            {items.map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className={cn(
                  "w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all duration-200",
                  "hover:bg-accent hover:text-accent-foreground",
                  "flex items-center space-x-3",
                  activeSection === item.id
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
                data-testid={`nav-${item.id}`}
              >
                <span className="text-base">{item.icon}</span>
                <span className="font-medium">{item.title}</span>
              </button>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}