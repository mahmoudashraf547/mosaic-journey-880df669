import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Toaster } from "sonner";
import {
  Home,
  BookOpen,
  Users,
  Heart,
  FlaskConical,
  Laptop,
  Mail,
  Plus,
  Eye,
  EyeOff,
  Sparkles,
  Palette,
} from "lucide-react";
import { useContent, useList } from "@/lib/portfolio-store";
import { useAuth } from "@/lib/auth";
import { LoginButton } from "@/components/portfolio/LoginButton";
import { InstitutionalHeader } from "@/components/portfolio/InstitutionalHeader";
import { BlockRenderer } from "@/components/portfolio/BlockRenderer";

export const Route = createFileRoute("/")({ component: Index });

type TabDef = { id: string; label: string; icon: typeof Home; builtin?: boolean };

const BUILTIN_TABS: TabDef[] = [
  { id: "home", label: "الرئيسية", icon: Home, builtin: true },
  { id: "academic", label: "الكفاءة الأكاديمية والخبرة التخصصية", icon: BookOpen, builtin: true },
  { id: "diversity", label: "التنوع في التدريس", icon: Users, builtin: true },
  { id: "values", label: "القيم والاتجاهات المهنية", icon: Heart, builtin: true },
  { id: "research", label: "ثقافة البحث والتعلم المستمر", icon: FlaskConical, builtin: true },
  { id: "tech", label: "المهارات التقنية", icon: Laptop, builtin: true },
  { id: "contact", label: "التواصل", icon: Mail, builtin: true },
];

function HiddenSectionsPanel() {
  const { content, remove } = useContent();
  const { isAdmin } = useAuth();
  const hidden = Object.keys(content).filter(
    (k) => k.endsWith("::hidden") && content[k] === "1"
  );
  if (!isAdmin || hidden.length === 0) return null;
  return (
    <div className="glass rounded-2xl p-4 mb-6">
      <p className="text-sm font-semibold text-violet-800 mb-2 flex items-center gap-2">
        <EyeOff className="w-4 h-4" /> أقسام مخفية ({hidden.length})
      </p>
      <div className="flex flex-wrap gap-2">
        {hidden.map((k) => (
          <button
            key={k}
            onClick={() => remove(k)}
            className="text-xs px-3 py-1.5 rounded-lg bg-white/70 hover:bg-white text-violet-700 flex items-center gap-1"
          >
            <Eye className="w-3 h-3" /> إظهار {k.replace("::hidden", "")}
          </button>
        ))}
      </div>
    </div>
  );
}

function TopNav({
  active,
  setActive,
  tabs,
  removeCustomTab,
}: {
  active: string;
  setActive: (id: string) => void;
  tabs: TabDef[];
  removeCustomTab: (id: string) => void;
}) {
  const { isAdmin } = useAuth();
  return (
    <nav className="sticky top-0 z-50 bg-white/70 backdrop-blur-2xl border-b border-violet-100/80 shadow-[0_4px_30px_-12px_rgba(99,102,241,0.18)]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center gap-3">
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="p-2 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-md ring-1 ring-white/40">
            <Palette className="w-4 h-4" />
          </div>
          <span className="hidden sm:block font-bold text-violet-950 text-sm tracking-tight">
            ملف الإنجاز
          </span>
        </div>
        <div className="flex-1 overflow-x-auto scrollbar-thin">
          <div className="flex gap-1 min-w-max">
            {tabs.map((t) => {
              const Icon = t.icon;
              const isActive = active === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActive(t.id)}
                  className={`group relative flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl text-sm font-medium transition-all whitespace-nowrap
                    ${
                      isActive
                        ? "bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-300/50"
                        : "text-violet-800 hover:bg-violet-50"
                    }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden md:inline">{t.label}</span>
                  {!t.builtin && isAdmin && (
                    <span
                      role="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm("حذف هذا التبويب؟")) removeCustomTab(t.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 -ml-1 text-xs px-1 rounded bg-white/30"
                    >
                      ×
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <LoginButton />
      </div>
    </nav>
  );
}

function BackgroundBlobs() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
      <div
        className="paint-blob animate-float"
        style={{
          width: 500,
          height: 500,
          top: -100,
          right: -100,
          background: "radial-gradient(circle, #a5b4fc, transparent)",
        }}
      />
      <div
        className="paint-blob animate-float"
        style={{
          width: 600,
          height: 600,
          bottom: -150,
          left: -150,
          background: "radial-gradient(circle, #c4b5fd, transparent)",
          animationDelay: "3s",
        }}
      />
      <div
        className="paint-blob animate-float"
        style={{
          width: 400,
          height: 400,
          top: "40%",
          left: "30%",
          background: "radial-gradient(circle, #93c5fd, transparent)",
          animationDelay: "6s",
        }}
      />
    </div>
  );
}

function PageHeader({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-8 animate-fade-up">
      <p className="text-xs font-semibold tracking-widest text-violet-600 mb-2">{eyebrow}</p>
      <h2 className="text-3xl sm:text-4xl font-black gradient-text mb-2">{title}</h2>
      {subtitle && <p className="text-violet-700/80">{subtitle}</p>}
    </div>
  );
}

// Tab content components that use BlockRenderer
function HomeTab({ goNext }: { goNext: () => void }) {
  return <BlockRenderer tabId="home" goNext={goNext} />;
}

function AcademicTab() {
  return (
    <>
      <PageHeader eyebrow="المحور الأول" title="الكفاءة الأكاديمية والخبرة التخصصية" />
      <BlockRenderer tabId="academic" />
    </>
  );
}

function DiversityTab() {
  return (
    <>
      <PageHeader eyebrow="المحور الثاني" title="التنوع في التدريس" />
      <BlockRenderer tabId="diversity" />
    </>
  );
}

function ValuesTab() {
  return (
    <>
      <PageHeader eyebrow="المحور الثالث" title="القيم والاتجاهات المهنية" />
      <BlockRenderer tabId="values" />
    </>
  );
}

function ResearchTab() {
  return (
    <>
      <PageHeader eyebrow="المحور الرابع" title="ثقافة البحث والتعلم المستمر" />
      <BlockRenderer tabId="research" />
    </>
  );
}

function TechTab() {
  return (
    <>
      <PageHeader eyebrow="المحور الخامس" title="المهارات التقنية" />
      <BlockRenderer tabId="tech" />
    </>
  );
}

function ContactTab() {
  return (
    <>
      <PageHeader
        eyebrow="تواصل معي"
        title="التواصل والتعليقات"
        subtitle="يسعدني تواصلكم في أي وقت"
      />
      <BlockRenderer tabId="contact" />
    </>
  );
}

function CustomTabContent({ tabId, label }: { tabId: string; label: string }) {
  return (
    <>
      <PageHeader eyebrow="تبويب مخصّص" title={label} />
      <BlockRenderer tabId={tabId} />
    </>
  );
}

function Index() {
  const [active, setActive] = useState("home");
  const { items: customTabs, add: addTab, remove: removeTab } = useList("nav::custom-tabs", []);
  const [showAdd, setShowAdd] = useState(false);
  const [newTabLabel, setNewTabLabel] = useState("");
  const { isAdmin } = useAuth();

  const tabs: TabDef[] = [
    ...BUILTIN_TABS,
    ...customTabs.map((t) => ({ id: `custom-${t.id}`, label: t.label, icon: Sparkles })),
  ];

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [active]);

  const removeCustomTab = (fullId: string) => {
    const rawId = fullId.replace(/^custom-/, "");
    removeTab(rawId);
    if (active === fullId) setActive("home");
  };

  return (
    <div className="min-h-screen relative">
      <BackgroundBlobs />
      <Toaster position="top-center" richColors />
      <InstitutionalHeader />
      <TopNav active={active} setActive={setActive} tabs={tabs} removeCustomTab={removeCustomTab} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <HiddenSectionsPanel />

        {isAdmin && (
          <div className="mb-6 flex justify-end">
            {!showAdd ? (
              <button
                onClick={() => setShowAdd(true)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl glass text-violet-700 hover:bg-white/80 text-sm font-medium"
              >
                <Plus className="w-4 h-4" /> إضافة تبويب جديد
              </button>
            ) : (
              <div className="flex gap-2 glass rounded-xl p-1.5">
                <input
                  autoFocus
                  value={newTabLabel}
                  onChange={(e) => setNewTabLabel(e.target.value)}
                  placeholder="اسم التبويب..."
                  className="px-3 py-1.5 rounded-lg bg-white/80 text-sm focus:outline-none"
                />
                <button
                  onClick={() => {
                    if (newTabLabel.trim()) {
                      addTab(newTabLabel.trim());
                      setNewTabLabel("");
                      setShowAdd(false);
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg gradient-brand text-white text-sm"
                >
                  إضافة
                </button>
                <button
                  onClick={() => setShowAdd(false)}
                  className="px-3 py-1.5 rounded-lg text-violet-600 text-sm"
                >
                  إلغاء
                </button>
              </div>
            )}
          </div>
        )}

        <div key={active} className="animate-fade-up">
          {active === "home" && <HomeTab goNext={() => setActive("academic")} />}
          {active === "academic" && <AcademicTab />}
          {active === "diversity" && <DiversityTab />}
          {active === "values" && <ValuesTab />}
          {active === "research" && <ResearchTab />}
          {active === "tech" && <TechTab />}
          {active === "contact" && <ContactTab />}
          {active.startsWith("custom-") && (
            <CustomTabContent
              tabId={active.replace("custom-", "")}
              label={tabs.find((t) => t.id === active)?.label ?? "تبويب"}
            />
          )}
        </div>

        <footer className="mt-16 text-center text-xs text-violet-700/60">
          ملف الإنجاز . التربية الفنية . ريّان النبهاني
        </footer>
      </main>
    </div>
  );
}
