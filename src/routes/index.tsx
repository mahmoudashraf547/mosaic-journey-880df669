import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Toaster } from "sonner";
import {
  Home, BookOpen, Users, Heart, FlaskConical, Laptop, Mail, Plus, Sparkles, Palette,
} from "lucide-react";
import { EditableText } from "@/components/portfolio/EditableText";
import { useContent, useList } from "@/lib/portfolio-store";
import { useAuth } from "@/lib/auth";
import { LoginButton } from "@/components/portfolio/LoginButton";
import { InstitutionalHeader } from "@/components/portfolio/InstitutionalHeader";
import { ContentPage } from "@/components/portfolio/ContentPage";

export const Route = createFileRoute("/")({ component: Index });

type TabDef = { id: string; label: string; icon: any; builtin?: boolean, subtitle?: string };

const BUILTIN_TABS: TabDef[] = [
  { id: "home", label: "الرئيسية", icon: Home, builtin: true, subtitle: "مرحبًا بكم في رحلتي التدريسية — مساحة تجمع بين الإبداع الفني والممارسة التربوية." },
  { id: "academic", label: "الكفاءة الأكاديمية", icon: BookOpen, builtin: true, subtitle: "توثيق الخبرات والخطط والمساقات الدراسية."}, 
  { id: "diversity", label: "التنوع في التدريس", icon: Users, builtin: true, subtitle: "استراتيجيات وأدوات لتلبية احتياجات كافة الطلاب." },
  { id: "values", label: "القيم المهنية", icon: Heart, builtin: true, subtitle: "تأملات في فلسفتي وأخلاقياتي التعليمية." },
  { id: "research", label: "البحث والتعلم", icon: FlaskConical, builtin: true, subtitle: "مشاريع بحثية وأدلة على التطور المهني المستمر." },
  { id: "tech", label: "المهارات التقنية", icon: Laptop, builtin: true, subtitle: "توظيف التكنولوجيا لتعزيز العملية التعليمية." },
  { id: "contact", label: "التواصل", icon: Mail, builtin: true, subtitle: "يسعدني تواصلكم في أي وقت."}, 
];

function TopNav({ active, setActive, tabs, removeCustomTab }: {
  active: string; setActive: (id: string) => void; tabs: TabDef[]; removeCustomTab: (id: string) => void;
}) {
  const { isAdmin } = useAuth();
  return (
    <nav className="sticky top-0 z-40 bg-white/80 backdrop-blur-2xl border-b border-violet-100/80 shadow-sm">
      <div className="max-w-7xl mx-auto px-2 sm:px-6 py-2 flex items-center gap-2">
        <div className="flex items-center gap-2.5 shrink-0 px-2">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-md">
            <Palette className="w-5 h-5" />
          </div>
          <span className="hidden sm:block font-bold text-violet-950 text-base tracking-tight">ملف الإنجاز</span>
        </div>
        <div className="flex-1 overflow-x-auto scrollbar-thin">
          <div className="flex gap-1.5 min-w-max px-1">
            {tabs.map((t) => {
              const Icon = t.icon;
              const isActive = active === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActive(t.id)}
                  className={`group relative flex items-center gap-2.5 px-3 sm:px-4 py-2.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap
                    ${isActive
                      ? "bg-violet-600 text-white shadow-md shadow-violet-300/50"
                      : "text-violet-700 hover:bg-violet-100/70"}`}
                >
                  <Icon className={`w-4 h-4 transition-transform ${isActive ? 'scale-110' : 'scale-100'}`} />
                  <span className="hidden md:inline">{t.label}</span>
                  {!t.builtin && isAdmin && (
                    <span
                      role="button"
                      onClick={(e) => { e.stopPropagation(); if (confirm("هل أنت متأكد من حذف هذا التبويب؟")) removeCustomTab(t.id); }}
                      className="absolute -top-1 -right-1 opacity-0 group-hover:opacity-100 p-0.5 rounded-full bg-red-500 text-white text-xs"
                    >×</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <div className="px-2">
          <LoginButton />
        </div>
      </div>
    </nav>
  );
}

function BackgroundBlobs() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10 opacity-50">
      <div className="absolute w-[500px] h-[500px] top-[-100px] right-[-100px] bg-violet-200/50 rounded-full blur-3xl animate-float" />
      <div className="absolute w-[600px] h-[600px] bottom-[-150px] left-[-150px] bg-indigo-200/50 rounded-full blur-3xl animate-float animation-delay-3000" />
      <div className="absolute w-[400px] h-[400px] top-[40%] left-[30%] bg-blue-200/50 rounded-full blur-3xl animate-float animation-delay-6000" />
    </div>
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
    ...customTabs.map((t) => ({ id: `custom-${t.id}`, label: t.label, icon: Sparkles, subtitle: "محتوى مخصص" })),
  ];

  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [active]);

  const removeCustomTab = (fullId: string) => {
    const rawId = fullId.replace(/^custom-/, "");
    removeTab(rawId);
    if (active === fullId) setActive("home");
  };
  
  const activeTab = tabs.find(t => t.id === active) || BUILTIN_TABS[0];

  return (
    <div className="min-h-screen bg-gray-50/50 font-sans">
      <BackgroundBlobs />
      <Toaster position="top-center" richColors />
      <InstitutionalHeader />
      <TopNav active={active} setActive={setActive} tabs={tabs} removeCustomTab={removeCustomTab} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
        {isAdmin && (
          <div className="mb-8 flex justify-end">
            {!showAdd ? (
              <button
                onClick={() => setShowAdd(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/70 backdrop-blur-sm border-violet-200/50 text-violet-700 hover:bg-white/90 text-sm font-semibold shadow-sm"
              ><Plus className="w-4 h-4" /> إضافة تبويب جديد</button>
            ) : (
              <div className="flex gap-2 bg-white/70 backdrop-blur-sm border-violet-200/50 rounded-xl p-2">
                <input
                  autoFocus
                  value={newTabLabel}
                  onChange={(e) => setNewTabLabel(e.target.value)}
                  placeholder="اسم التبويب الجديد..."
                  className="px-3 py-1.5 rounded-lg bg-white/80 text-sm focus:outline-none focus:ring-2 ring-violet-400 border-transparent"
                />
                <button
                  onClick={() => { if (newTabLabel.trim()) { addTab(newTabLabel.trim()); setNewTabLabel(""); setShowAdd(false); } }}
                  className="px-4 py-2 rounded-lg bg-violet-600 text-white text-sm font-semibold hover:bg-violet-700"
                >إضافة</button>
                <button onClick={() => setShowAdd(false)} className="px-3 py-1.5 rounded-lg text-sm text-violet-600 hover:bg-violet-100/70">إلغاء</button>
              </div>
            )}
          </div>
        )}

        <div key={active} className="animate-fade-up">
            <ContentPage 
                pageKey={activeTab.id}
                title={activeTab.label}
                eyebrow={activeTab.builtin ? `المحور: ${activeTab.label}` : 'تبويب مخصص'}
                subtitle={activeTab.subtitle}
            />
        </div>

        <footer className="mt-20 text-center text-xs text-violet-700/70">
            <EditableText k="footer::text" defaultValue="ملف الإنجاز · التربية الفنية · ريّان النبهاني" as="p" />
        </footer>
      </main>
    </div>
  );
}
