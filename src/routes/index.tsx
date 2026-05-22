import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Toaster } from "sonner";
import {
  Home, BookOpen, Users, Heart, FlaskConical, Laptop, Mail, Plus, Eye, EyeOff, Sparkles, GraduationCap, Palette,
} from "lucide-react";
import { EditableText } from "@/components/portfolio/EditableText";
import { Section, DynamicSubList } from "@/components/portfolio/Section";
import { FileGallery } from "@/components/portfolio/FileGallery";
import { ContactBlock } from "@/components/portfolio/ContactBlock";
import { useContent, useList } from "@/lib/portfolio-store";
import { useAuth } from "@/lib/auth";
import { LoginButton } from "@/components/portfolio/LoginButton";
import { InstitutionalHeader } from "@/components/portfolio/InstitutionalHeader";

export const Route = createFileRoute("/")({ component: Index });

type TabDef = { id: string; label: string; icon: any; builtin?: boolean };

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
  const hidden = Object.keys(content).filter((k) => k.endsWith("::hidden") && content[k] === "1");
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
          ><Eye className="w-3 h-3" /> إظهار {k.replace("::hidden", "")}</button>
        ))}
      </div>
    </div>
  );
}

function TopNav({ active, setActive, tabs, removeCustomTab }: {
  active: string; setActive: (id: string) => void; tabs: TabDef[]; removeCustomTab: (id: string) => void;
}) {
  const { isAdmin } = useAuth();
  return (
    <nav className="sticky top-0 z-50 bg-white/70 backdrop-blur-2xl border-b border-violet-100/80 shadow-[0_4px_30px_-12px_rgba(99,102,241,0.18)]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center gap-3">
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="p-2 rounded-xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-md ring-1 ring-white/40">
            <Palette className="w-4 h-4" />
          </div>
          <span className="hidden sm:block font-bold text-violet-950 text-sm tracking-tight">ملف الإنجاز</span>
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
                    ${isActive
                      ? "bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-md shadow-violet-300/50"
                      : "text-violet-800 hover:bg-violet-50"}`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden md:inline">{t.label}</span>
                  {!t.builtin && isAdmin && (
                    <span
                      role="button"
                      onClick={(e) => { e.stopPropagation(); if (confirm("حذف هذا التبويب؟")) removeCustomTab(t.id); }}
                      className="opacity-0 group-hover:opacity-100 -ml-1 text-xs px-1 rounded bg-white/30"
                    >×</span>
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
      <div className="paint-blob animate-float" style={{ width: 500, height: 500, top: -100, right: -100, background: "radial-gradient(circle, #a5b4fc, transparent)" }} />
      <div className="paint-blob animate-float" style={{ width: 600, height: 600, bottom: -150, left: -150, background: "radial-gradient(circle, #c4b5fd, transparent)", animationDelay: "3s" }} />
      <div className="paint-blob animate-float" style={{ width: 400, height: 400, top: "40%", left: "30%", background: "radial-gradient(circle, #93c5fd, transparent)", animationDelay: "6s" }} />
    </div>
  );
}

function PageHeader({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return (
    <div className="mb-8 animate-fade-up">
      <p className="text-xs font-semibold tracking-widest text-violet-600 mb-2">{eyebrow}</p>
      <h2 className="text-3xl sm:text-4xl font-black gradient-text mb-2">{title}</h2>
      {subtitle && <p className="text-violet-700/80">{subtitle}</p>}
    </div>
  );
}

function HomePage({ goNext }: { goNext: () => void }) {
  return (
    <div className="space-y-10">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-[2.5rem] glass-strong p-8 sm:p-14 text-center">
        <div className="absolute top-0 left-0 w-40 h-40 rounded-full bg-gradient-to-br from-blue-200 to-violet-200 blur-3xl opacity-60" />
        <div className="absolute bottom-0 right-0 w-56 h-56 rounded-full bg-gradient-to-br from-violet-200 to-pink-200 blur-3xl opacity-60" />
        <div className="relative space-y-4 animate-fade-up">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs font-semibold text-violet-700">
            <Sparkles className="w-3.5 h-3.5" /> ملف الإنجاز الإلكتروني
          </div>
          <EditableText
            k="hero::title"
            defaultValue="ملف الإنجاز"
            as="h1"
            className="text-4xl sm:text-6xl font-black gradient-text leading-tight tracking-tight"
          />
          <EditableText
            k="hero::subtitle"
            defaultValue="للطالب المعلم: ريّان النبهاني"
            as="h2"
            className="text-xl sm:text-2xl font-semibold text-violet-800"
          />
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full gradient-brand text-white text-sm font-semibold shadow-md">
            <GraduationCap className="w-4 h-4" />
            <EditableText k="hero::major" defaultValue="التربية الفنية" as="span" className="text-white" />
          </div>
          <EditableText
            k="hero::welcome"
            defaultValue="مرحبًا بكم في رحلتي التدريسية — مساحة تجمع بين الإبداع الفني والممارسة التربوية، توثّق نموّي المهني وتعكس فلسفتي في تعليم الفن."
            as="p"
            multiline
            className="max-w-2xl mx-auto text-violet-800/90 leading-relaxed pt-4"
          />
          <EditableText
            k="hero::intro"
            defaultValue="يضمّ هذا الملف خططًا تدريسية، أوراقًا تأمّلية، مشاريع طلابية، وأدلّة على تطوّري المهني خلال التربية الميدانية."
            as="p"
            multiline
            className="max-w-2xl mx-auto text-violet-700/80 text-sm"
          />
          <button
            onClick={goNext}
            className="mt-4 inline-flex items-center gap-2 px-7 py-3 rounded-2xl gradient-brand text-white font-semibold shadow-xl hover:shadow-2xl hover-lift"
          >
            ادخل إلى بقية الملف ←
          </button>
        </div>
      </section>

      <Section sectionKey="home::philosophy" defaultTitle="فلسفتي في التدريس" defaultOpen>
        <EditableText
          k="home::philosophy::body"
          defaultValue="أؤمن بأن تعليم الفن رحلة اكتشاف للذات، وأن المعلّم وسيط يفتح أمام طلابه نوافذ للتعبير والإبداع، ويوازن بين المعرفة التقنية والحرية الفنية."
          as="p"
          multiline
          className="text-violet-800/90 leading-relaxed"
        />
      </Section>

      <Section sectionKey="home::cv" defaultTitle="السيرة الذاتية / CV">
        <EditableText
          k="home::cv::body"
          defaultValue="أضف هنا سيرتك الذاتية أو ارفع نسخة PDF من السيرة باستخدام مساحة الرفع أدناه."
          as="p"
          multiline
          className="text-violet-800/90"
        />
      </Section>

      <div>
        <PageHeader eyebrow="الأوراق التأمّلية" title="3 أوراق تأمّلية تمهيدية" />
        <div className="grid md:grid-cols-3 gap-5">
          {[1, 2, 3].map((n) => (
            <Section
              key={n}
              sectionKey={`home::reflective::${n}`}
              defaultTitle={`الورقة التأمّلية ${n}`}
              defaultOpen={false}
            >
              <EditableText
                k={`home::reflective::${n}::body`}
                defaultValue="اكتب هنا ملخّصًا للورقة التأمّلية، أو ارفع ملف الورقة كاملًا."
                as="p"
                multiline
                className="text-violet-800/90 text-sm"
              />
            </Section>
          ))}
        </div>
      </div>
    </div>
  );
}

function AcademicPage() {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="المحور الأول" title="الكفاءة الأكاديمية والخبرة التخصصية" />
      <Section sectionKey="academic::unit-plan-1" defaultTitle="خطة الوحدة المطوّرة 1" defaultOpen />
      <Section sectionKey="academic::axis-reflection" defaultTitle="الورقة التأمّلية للمحور الأول" />
      <div>
        <p className="text-violet-800 font-semibold mb-3">الأوراق التأمّلية التخصصية الثلاث</p>
        <div className="grid md:grid-cols-3 gap-4">
          {[1, 2, 3].map((n) => (
            <Section key={n} sectionKey={`academic::spec-reflection::${n}`} defaultTitle={`ورقة تخصصية ${n}`} />
          ))}
        </div>
      </div>
      <div className="pt-4">
        <h3 className="text-2xl font-bold gradient-text mb-4">مساقات أخرى</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <Section sectionKey="academic::curriculum" defaultTitle="مساق المناهج" />
          <Section sectionKey="academic::methods-1" defaultTitle="طرق تدريس 1" />
          <Section sectionKey="academic::methods-2" defaultTitle="طرق تدريس 2" />
          <Section sectionKey="academic::projects" defaultTitle="المشاريع الكبرى" />
        </div>
      </div>
    </div>
  );
}

function DiversityPage() {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="المحور الثاني" title="التنوع في التدريس" />
      <Section sectionKey="diversity::axis-reflection" defaultTitle="الورقة التأمّلية للمحور" defaultOpen />
      <div className="glass rounded-3xl p-5 space-y-5">
        <h3 className="text-xl font-bold text-violet-900 flex items-center gap-2">
          <BookOpen className="w-5 h-5" /> الخطط التدريسية
        </h3>
        <div className="space-y-4">
          <div className="rounded-2xl bg-white/40 p-4">
            <p className="font-semibold text-violet-800 mb-3">خطط دروس الصف السادس</p>
            <DynamicSubList
              listKey="diversity::grade6::list"
              itemPrefix="diversity::grade6::lesson"
              itemDefaultTitle={(l) => `الدرس: ${l}`}
              addLabel="اسم الدرس..."
              defaultItems={[{ id: "g6-1", label: "الدرس الأول" }]}
            />
          </div>
          <div className="rounded-2xl bg-white/40 p-4">
            <p className="font-semibold text-violet-800 mb-3">خطط دروس الصف السابع</p>
            <DynamicSubList
              listKey="diversity::grade7::list"
              itemPrefix="diversity::grade7::lesson"
              itemDefaultTitle={(l) => `الدرس: ${l}`}
              addLabel="اسم الدرس..."
              defaultItems={[{ id: "g7-1", label: "الدرس الأول" }]}
            />
          </div>
        </div>
      </div>
      <Section sectionKey="diversity::comprehensive" defaultTitle="الورقة التأمّلية الشاملة" />
      <Section sectionKey="diversity::peer-visit" defaultTitle="أدلّة الزيارة التبادلية للأقران" />
      <Section sectionKey="diversity::parent-form" defaultTitle="استمارة التواصل مع أولياء الأمور" />
    </div>
  );
}

function ValuesPage() {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="المحور الثالث" title="القيم والاتجاهات المهنية" />
      <Section sectionKey="values::axis-reflection" defaultTitle="الورقة التأمّلية للمحور" defaultOpen />
      <Section sectionKey="values::philosophy" defaultTitle="فلسفتي التدريسية" />
      <Section sectionKey="values::scenario-tool" defaultTitle="أداة تقييم السلوك المهني القائمة على السيناريوهات" />
      <Section sectionKey="values::attendance" defaultTitle="سجل الحضور والانصراف" />
    </div>
  );
}

function ResearchPage() {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="المحور الرابع" title="ثقافة البحث والتعلم المستمر" />
      <Section sectionKey="research::axis-reflection" defaultTitle="الورقة التأمّلية للمحور" defaultOpen />
      <Section sectionKey="research::action-research" defaultTitle="مشروع البحث الإجرائي" />
      <Section sectionKey="research::pd" defaultTitle="أدلّة التطور المهني" />
      <Section sectionKey="research::workshops" defaultTitle="خطط الورش الفنية" />
      <div>
        <h3 className="text-2xl font-bold gradient-text mb-4">المشاريع السابقة</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <Section sectionKey="research::prev::measurement" defaultTitle="مشروع القياس والتقويم" />
          <Section sectionKey="research::prev::psychology" defaultTitle="مشروع علم النفس" />
          <Section sectionKey="research::prev::special-needs" defaultTitle="مشروع المتعلّمين من ذوي الاحتياجات" />
        </div>
      </div>
      <Section sectionKey="research::exhibitions" defaultTitle="المعارض التخصصية" />
    </div>
  );
}

function TechPage() {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="المحور الخامس" title="المهارات التقنية" />
      <Section sectionKey="tech::axis-reflection" defaultTitle="الورقة التأمّلية للمحور" defaultOpen />
      <Section sectionKey="tech::integration" defaultTitle="توظيف التكنولوجيا في الخطط والدروس" />
      <Section sectionKey="tech::software" defaultTitle="مهارات البرمجيات والأجهزة" />
      <Section sectionKey="tech::presentations" defaultTitle="العروض التقديمية المتميزة" />
      <Section sectionKey="tech::worksheets" defaultTitle="أوراق العمل" />
    </div>
  );
}

function ContactPage() {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="تواصل معي" title="التواصل والتعليقات" subtitle="يسعدني تواصلكم في أي وقت" />
      <ContactBlock />
      <Section sectionKey="contact::extra" defaultTitle="ملفات / مرفقات إضافية" />
    </div>
  );
}

function CustomTabPage({ tabId, label }: { tabId: string; label: string }) {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="تبويب مخصّص" title={label} />
      <Section sectionKey={`custom::${tabId}::main`} defaultTitle="القسم الرئيسي" defaultOpen />
      <Section sectionKey={`custom::${tabId}::extra`} defaultTitle="قسم إضافي" />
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
    ...customTabs.map((t) => ({ id: `custom-${t.id}`, label: t.label, icon: Sparkles })),
  ];

  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [active]);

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
              ><Plus className="w-4 h-4" /> إضافة تبويب جديد</button>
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
                  onClick={() => { if (newTabLabel.trim()) { addTab(newTabLabel.trim()); setNewTabLabel(""); setShowAdd(false); } }}
                  className="px-3 py-1.5 rounded-lg gradient-brand text-white text-sm"
                >إضافة</button>
                <button onClick={() => setShowAdd(false)} className="px-3 py-1.5 rounded-lg text-violet-600 text-sm">إلغاء</button>
              </div>
            )}
          </div>
        )}


        <div key={active} className="animate-fade-up">
          {active === "home" && <HomePage goNext={() => setActive("academic")} />}
          {active === "academic" && <AcademicPage />}
          {active === "diversity" && <DiversityPage />}
          {active === "values" && <ValuesPage />}
          {active === "research" && <ResearchPage />}
          {active === "tech" && <TechPage />}
          {active === "contact" && <ContactPage />}
          {active.startsWith("custom-") && (
            <CustomTabPage
              tabId={active.replace("custom-", "")}
              label={tabs.find((t) => t.id === active)?.label ?? "تبويب"}
            />
          )}
        </div>

        <footer className="mt-16 text-center text-xs text-violet-700/60">
          ملف الإنجاز · التربية الفنية · ريّان النبهاني
        </footer>
      </main>
    </div>
  );
}
