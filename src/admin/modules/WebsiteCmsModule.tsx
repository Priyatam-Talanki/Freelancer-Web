import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Star, Eye, EyeOff, Globe, Save, Pencil, X } from 'lucide-react';
import { AdminBootstrapData } from '../types';
import { adminApi, formatMoney } from '../api';
import { AdminCheckbox, AdminSelect } from '../components/AdminControls';

export interface WebsiteCmsModuleProps {
  view: 'cms-home' | 'services' | 'portfolio' | 'cms-testimonials' | 'cms-blog' | 'cms-seo';
  data: AdminBootstrapData;
  onUpdate: (next: AdminBootstrapData) => void;
  onNotify: (type: 'success' | 'error' | 'info', title: string, msg: string) => void;
}

const SERVICE_CATEGORIES = [
  { value: 'Business Websites', label: 'Business Websites' },
  { value: 'E-commerce Development', label: 'E-commerce Development' },
  { value: 'Custom Software', label: 'Custom Software' },
  { value: 'UI/UX Design', label: 'UI/UX Design' },
  { value: '3D Interactive Websites', label: '3D Interactive Websites' },
];

export const WebsiteCmsModule: React.FC<WebsiteCmsModuleProps> = ({
  view,
  data,
  onUpdate,
  onNotify,
}) => {
  const inputClass =
    'w-full bg-[#FBF8F1] border border-[#CBBFA9] focus:border-[#A64B2A] focus:ring-2 focus:ring-[#A64B2A]/15 px-3.5 py-2.5 text-sm text-[#2B231D] rounded-xl outline-none transition-all';

  // Service Form (Add or Edit)
  const [editingSrvId, setEditingSrvId] = useState<string | null>(null);
  const [srvName, setSrvName] = useState('');
  const [srvCategory, setSrvCategory] = useState('Business Websites');
  const [srvPrice, setSrvPrice] = useState('');
  const [srvCurrency, setSrvCurrency] = useState('INR');
  const [srvDelivery, setSrvDelivery] = useState('1–2 Weeks');
  const [srvDesc, setSrvDesc] = useState('');
  const [srvFeatured, setSrvFeatured] = useState(false);
  const [srvAvailable, setSrvAvailable] = useState(true);
  const [srvCustomQuote, setSrvCustomQuote] = useState(false);

  // Portfolio Form (Add or Edit)
  const [editingPfId, setEditingPfId] = useState<string | null>(null);
  const [pfTitle, setPfTitle] = useState('');
  const [pfCategory, setPfCategory] = useState('Business Website');
  const [pfClient, setPfClient] = useState('');
  const [pfDemo, setPfDemo] = useState('');
  const [pfScreenshot, setPfScreenshot] = useState('');
  const [pfTech, setPfTech] = useState('React, TypeScript, Tailwind CSS');
  const [pfDesc, setPfDesc] = useState('');
  const [pfFeatured, setPfFeatured] = useState(false);
  const [pfPublished, setPfPublished] = useState(true);

  // CMS Draft State
  const [draft, setDraft] = useState(data.cms.draft);
  useEffect(() => {
    setDraft(data.cms.draft);
  }, [data.cms.draft]);

  // Testimonial / FAQ / Blog Add & Edit
  const [editTestId, setEditTestId] = useState<string | null>(null);
  const [testAuthor, setTestAuthor] = useState('');
  const [testRole, setTestRole] = useState('');
  const [testQuote, setTestQuote] = useState('');

  const [editFaqId, setEditFaqId] = useState<string | null>(null);
  const [faqQ, setFaqQ] = useState('');
  const [faqA, setFaqA] = useState('');

  const [editBlogId, setEditBlogId] = useState<string | null>(null);
  const [blogTitle, setBlogTitle] = useState('');
  const [blogExcerpt, setBlogExcerpt] = useState('');
  const [blogPublished, setBlogPublished] = useState(false);

  const resetServiceForm = () => {
    setEditingSrvId(null);
    setSrvName('');
    setSrvCategory('Business Websites');
    setSrvPrice('');
    setSrvCurrency('INR');
    setSrvDelivery('1–2 Weeks');
    setSrvDesc('');
    setSrvFeatured(false);
    setSrvAvailable(true);
    setSrvCustomQuote(false);
  };

  const resetPortfolioForm = () => {
    setEditingPfId(null);
    setPfTitle('');
    setPfCategory('Business Website');
    setPfClient('');
    setPfDemo('');
    setPfScreenshot('');
    setPfTech('React, TypeScript, Tailwind CSS');
    setPfDesc('');
    setPfFeatured(false);
    setPfPublished(true);
  };

  const saveDraft = async (patch: Record<string, unknown>, label = 'Draft Saved') => {
    try {
      const next = await adminApi.saveCmsDraft(patch);
      onUpdate(next);
      onNotify('success', label, 'Changes saved to CMS draft.');
    } catch (err) {
      onNotify('error', 'Save Failed', err instanceof Error ? err.message : 'Could not save draft.');
    }
  };

  const publishLive = async () => {
    try {
      const next = await adminApi.publishCms();
      onUpdate(next);
      onNotify('success', 'Published Live', 'CMS draft is now published.');
    } catch (err) {
      onNotify('error', 'Publish Failed', err instanceof Error ? err.message : 'Could not publish.');
    }
  };

  const cmsStatusBar = (
    <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-2xl bg-[#F6F1E7] border border-[#D8CCB8]">
      <span className="font-mono text-xs text-[#5E5146]">
        CMS Status:{' '}
        <strong className={data.cms.status === 'published' ? 'text-[#2F5233]' : 'text-[#8A5A12]'}>
          {data.cms.status.toUpperCase()}
        </strong>{' '}
        • Updated {new Date(data.cms.updatedAt).toLocaleString()}
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => void saveDraft(draft as unknown as Record<string, unknown>)}
          className="btn-workshop-secondary px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Save Draft</span>
        </button>
        <button
          type="button"
          onClick={() => void publishLive()}
          className="btn-workshop-primary px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>Publish</span>
        </button>
      </div>
    </div>
  );

  // ── SERVICES & PRICING ──
  if (view === 'services') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Services &amp; Pricing Management</h1>
          <p className="font-editorial text-sm text-[#5E5146]">
            All current Orion packages are loaded below — edit any existing service or add new packages anytime.
          </p>
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              const payload = {
                name: srvName,
                category: srvCategory,
                price: Number(srvPrice) || 0,
                currency: srvCurrency,
                deliveryEstimate: srvDelivery,
                description: srvDesc,
                featured: srvFeatured,
                available: srvAvailable,
                customQuotation: srvCustomQuote,
              };
              const next = editingSrvId
                ? await adminApi.updateService(editingSrvId, payload)
                : await adminApi.createService(payload);
              onUpdate(next);
              onNotify('success', editingSrvId ? 'Service Updated' : 'Service Added', `${srvName} saved.`);
              resetServiceForm();
            } catch (err) {
              onNotify('error', 'Failed', err instanceof Error ? err.message : 'Could not save service.');
            }
          }}
          className="journal-sheet rounded-2xl p-6 border border-[#D8CCB8] space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-bold text-[#2B231D]">
              {editingSrvId ? 'Edit Service Package' : 'Add New Service Package'}
            </h2>
            {editingSrvId && (
              <button
                type="button"
                onClick={resetServiceForm}
                className="inline-flex items-center gap-1 text-xs font-mono text-[#863A1F] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" /> Cancel Edit
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input required placeholder="Service Name *" value={srvName} onChange={(e) => setSrvName(e.target.value)} className={inputClass} />
            <AdminSelect value={srvCategory} onChange={setSrvCategory} options={SERVICE_CATEGORIES} ariaLabel="Service category" />
            <input type="number" min="0" placeholder="Price" value={srvPrice} onChange={(e) => setSrvPrice(e.target.value)} className={inputClass} />
            <AdminSelect
              value={srvCurrency}
              onChange={setSrvCurrency}
              options={[
                { value: 'INR', label: 'INR (₹)' },
                { value: 'USD', label: 'USD ($)' },
                { value: 'EUR', label: 'EUR (€)' },
                { value: 'GBP', label: 'GBP (£)' },
              ]}
              ariaLabel="Service currency"
            />
            <input placeholder="Delivery (e.g. 7–10 Days)" value={srvDelivery} onChange={(e) => setSrvDelivery(e.target.value)} className={inputClass} />
          </div>
          <textarea rows={2} placeholder="Service description..." value={srvDesc} onChange={(e) => setSrvDesc(e.target.value)} className={inputClass} />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <AdminCheckbox checked={srvFeatured} onChange={setSrvFeatured} label="Featured Service" />
            <AdminCheckbox checked={srvAvailable} onChange={setSrvAvailable} label="Available for Booking" />
            <AdminCheckbox checked={srvCustomQuote} onChange={setSrvCustomQuote} label="Custom Quotation Tier" />
          </div>
          <button type="submit" className="btn-workshop-primary px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
            {editingSrvId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{editingSrvId ? 'Save Changes' : 'Add Service'}</span>
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.services.map((s) => (
            <div key={s.id} className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] uppercase text-[#A64B2A] font-bold">{s.category}</span>
                  <h3 className="font-serif text-lg font-bold text-[#2B231D]">{s.name}</h3>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingSrvId(s.id);
                      setSrvName(s.name);
                      setSrvCategory(s.category);
                      setSrvPrice(String(s.price));
                      setSrvCurrency(s.currency || 'INR');
                      setSrvDelivery(s.deliveryEstimate);
                      setSrvDesc(s.description);
                      setSrvFeatured(s.featured);
                      setSrvAvailable(s.available);
                      setSrvCustomQuote(s.customQuotation);
                    }}
                    className="p-1.5 rounded-lg bg-[#EDE5D5] text-[#2B231D] hover:bg-[#E3D7C3] cursor-pointer"
                    title="Edit Service"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => onUpdate(await adminApi.updateService(s.id, { featured: !s.featured }))}
                    className={`p-1.5 rounded-lg cursor-pointer ${s.featured ? 'bg-[#F7EFE0] text-[#C28B37]' : 'bg-[#EDE5D5] text-[#8A7B6D]'}`}
                    title="Toggle Featured"
                  >
                    <Star className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => onUpdate(await adminApi.updateService(s.id, { available: !s.available }))}
                    className="px-2 py-1 rounded-lg bg-[#EDE5D5] text-[10px] font-mono font-bold text-[#2B231D] cursor-pointer"
                  >
                    {s.available ? 'Active' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(`Delete "${s.name}"?`)) return;
                      onUpdate(await adminApi.deleteService(s.id));
                    }}
                    className="p-1.5 rounded-lg bg-[#F4E5DC] text-[#863A1F] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-[#5E5146]">{s.description}</p>
              <p className="font-mono text-xs font-bold text-[#2F5233]">
                {formatMoney(s.price, s.currency)} • {s.deliveryEstimate}
                {s.customQuotation ? ' • Custom Quote' : ''}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── PORTFOLIO & CASE STUDIES ──
  if (view === 'portfolio') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Portfolio &amp; Case Studies</h1>
          <p className="font-editorial text-sm text-[#5E5146]">
            All current Work Book folios are pre-loaded — edit any entry, toggle publish/featured, or add new case studies.
          </p>
        </div>

        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              const payload = {
                title: pfTitle,
                category: pfCategory,
                clientName: pfClient,
                demoUrl: pfDemo,
                screenshotUrl: pfScreenshot,
                technologies: pfTech.split(',').map((t) => t.trim()).filter(Boolean),
                description: pfDesc,
                featured: pfFeatured,
                published: pfPublished,
              };
              const next = editingPfId
                ? await adminApi.updatePortfolio(editingPfId, payload)
                : await adminApi.createPortfolio(payload);
              onUpdate(next);
              onNotify('success', editingPfId ? 'Case Study Updated' : 'Case Study Added', `${pfTitle} saved.`);
              resetPortfolioForm();
            } catch (err) {
              onNotify('error', 'Failed', err instanceof Error ? err.message : 'Could not save project.');
            }
          }}
          className="journal-sheet rounded-2xl p-6 border border-[#D8CCB8] space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-bold text-[#2B231D]">
              {editingPfId ? 'Edit Portfolio Case Study' : 'Add New Portfolio Case Study'}
            </h2>
            {editingPfId && (
              <button
                type="button"
                onClick={resetPortfolioForm}
                className="inline-flex items-center gap-1 text-xs font-mono text-[#863A1F] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" /> Cancel Edit
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <input required placeholder="Project Title *" value={pfTitle} onChange={(e) => setPfTitle(e.target.value)} className={inputClass} />
            <input placeholder="Category" value={pfCategory} onChange={(e) => setPfCategory(e.target.value)} className={inputClass} />
            <input placeholder="Client Name (optional)" value={pfClient} onChange={(e) => setPfClient(e.target.value)} className={inputClass} />
            <input placeholder="Demo URL (https://...)" value={pfDemo} onChange={(e) => setPfDemo(e.target.value)} className={inputClass} />
            <input placeholder="Screenshot Image URL" value={pfScreenshot} onChange={(e) => setPfScreenshot(e.target.value)} className={inputClass} />
            <input placeholder="Technologies (comma separated)" value={pfTech} onChange={(e) => setPfTech(e.target.value)} className={inputClass} />
          </div>
          <textarea rows={2} placeholder="Case study description..." value={pfDesc} onChange={(e) => setPfDesc(e.target.value)} className={inputClass} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <AdminCheckbox checked={pfFeatured} onChange={setPfFeatured} label="Featured Case Study" />
            <AdminCheckbox checked={pfPublished} onChange={setPfPublished} label="Published on Website" />
          </div>
          <button type="submit" className="btn-workshop-primary px-5 py-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
            {editingPfId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{editingPfId ? 'Save Changes' : 'Add Case Study'}</span>
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.portfolio.map((item) => (
            <div key={item.id} className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-[10px] uppercase text-[#A64B2A] font-bold">{item.category}</span>
                  <h3 className="font-serif text-lg font-bold text-[#2B231D]">{item.title}</h3>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPfId(item.id);
                      setPfTitle(item.title);
                      setPfCategory(item.category);
                      setPfClient(item.clientName);
                      setPfDemo(item.demoUrl);
                      setPfScreenshot(item.screenshotUrl);
                      setPfTech(item.technologies.join(', '));
                      setPfDesc(item.description);
                      setPfFeatured(item.featured);
                      setPfPublished(item.published);
                    }}
                    className="p-1.5 rounded-lg bg-[#EDE5D5] text-[#2B231D] cursor-pointer"
                    title="Edit"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => onUpdate(await adminApi.updatePortfolio(item.id, { featured: !item.featured }))}
                    className={`p-1.5 rounded-lg cursor-pointer ${item.featured ? 'bg-[#F7EFE0] text-[#C28B37]' : 'bg-[#EDE5D5] text-[#8A7B6D]'}`}
                    title="Toggle Featured"
                  >
                    <Star className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => onUpdate(await adminApi.updatePortfolio(item.id, { published: !item.published }))}
                    className={`p-1.5 rounded-lg cursor-pointer ${item.published ? 'bg-[#E5EFE6] text-[#2F5233]' : 'bg-[#EDE5D5] text-[#8A7B6D]'}`}
                    title={item.published ? 'Published' : 'Unpublished'}
                  >
                    {item.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(`Delete "${item.title}"?`)) return;
                      onUpdate(await adminApi.deletePortfolio(item.id));
                    }}
                    className="p-1.5 rounded-lg bg-[#F4E5DC] text-[#863A1F] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-[#5E5146]">{item.description}</p>
              <p className="font-mono text-[11px] text-[#8A7B6D]">{item.technologies.join(' • ')}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ── HOMEPAGE & CONTACT EDITOR ──
  if (view === 'cms-home') {
    return (
      <div className="space-y-6">
        <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Homepage &amp; About CMS</h1>
        {cmsStatusBar}
        <div className="journal-sheet rounded-2xl p-6 border border-[#D8CCB8] space-y-4">
          <div>
            <label className="font-mono text-xs uppercase text-[#5E5146] block mb-1">Hero Headline</label>
            <input value={draft.heroTitle} onChange={(e) => setDraft({ ...draft, heroTitle: e.target.value })} className={inputClass} />
          </div>
          <div>
            <label className="font-mono text-xs uppercase text-[#5E5146] block mb-1">Hero Subtitle</label>
            <textarea rows={2} value={draft.heroSubtitle} onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })} className={inputClass} />
          </div>
          <div>
            <label className="font-mono text-xs uppercase text-[#5E5146] block mb-1">About Heading</label>
            <input value={draft.aboutHeading} onChange={(e) => setDraft({ ...draft, aboutHeading: e.target.value })} className={inputClass} />
          </div>
          <div>
            <label className="font-mono text-xs uppercase text-[#5E5146] block mb-1">About Story</label>
            <textarea rows={3} value={draft.aboutBody} onChange={(e) => setDraft({ ...draft, aboutBody: e.target.value })} className={inputClass} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input placeholder="Contact Phone" value={draft.contactPhone} onChange={(e) => setDraft({ ...draft, contactPhone: e.target.value })} className={inputClass} />
            <input placeholder="Instagram URL" value={draft.instagramUrl} onChange={(e) => setDraft({ ...draft, instagramUrl: e.target.value })} className={inputClass} />
            <input placeholder="LinkedIn URL" value={draft.linkedinUrl} onChange={(e) => setDraft({ ...draft, linkedinUrl: e.target.value })} className={inputClass} />
          </div>
        </div>
      </div>
    );
  }

  // ── TESTIMONIALS & FAQ (Pre-populated + Editable) ──
  if (view === 'cms-testimonials') {
    return (
      <div className="space-y-6">
        <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Testimonials &amp; FAQs</h1>
        {cmsStatusBar}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-[#2B231D]">Testimonials ({draft.testimonials.length})</h2>
              {editTestId && (
                <button type="button" onClick={() => { setEditTestId(null); setTestAuthor(''); setTestRole(''); setTestQuote(''); }} className="text-xs font-mono text-[#863A1F] cursor-pointer">
                  Cancel
                </button>
              )}
            </div>
            <input placeholder="Client Name" value={testAuthor} onChange={(e) => setTestAuthor(e.target.value)} className={inputClass} />
            <input placeholder="Role / Company" value={testRole} onChange={(e) => setTestRole(e.target.value)} className={inputClass} />
            <textarea rows={2} placeholder="Quote..." value={testQuote} onChange={(e) => setTestQuote(e.target.value)} className={inputClass} />
            <button
              type="button"
              onClick={() => {
                if (!testAuthor.trim() || !testQuote.trim()) return;
                const nextList = editTestId
                  ? draft.testimonials.map((t) =>
                      t.id === editTestId
                        ? { ...t, author: testAuthor.trim(), role: testRole.trim(), quote: testQuote.trim() }
                        : t
                    )
                  : [
                      ...draft.testimonials,
                      { id: `tst_${Date.now()}`, author: testAuthor.trim(), role: testRole.trim(), quote: testQuote.trim() },
                    ];
                setDraft({ ...draft, testimonials: nextList });
                setEditTestId(null);
                setTestAuthor('');
                setTestRole('');
                setTestQuote('');
                void saveDraft({ testimonials: nextList }, editTestId ? 'Testimonial Updated' : 'Testimonial Added');
              }}
              className="btn-workshop-primary px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            >
              {editTestId ? 'Update Testimonial' : 'Add Testimonial'}
            </button>
            {draft.testimonials.map((t) => (
              <div key={t.id} className="p-3 rounded-xl bg-[#F6F1E7] text-xs flex justify-between gap-2">
                <div>
                  <strong>{t.author}</strong> {t.role && `(${t.role})`}
                  <p className="text-[#5E5146] mt-0.5">&ldquo;{t.quote}&rdquo;</p>
                </div>
                <div className="flex items-start gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditTestId(t.id);
                      setTestAuthor(t.author);
                      setTestRole(t.role);
                      setTestQuote(t.quote);
                    }}
                    className="text-[#2B231D] cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const nextList = draft.testimonials.filter((x) => x.id !== t.id);
                      setDraft({ ...draft, testimonials: nextList });
                      void saveDraft({ testimonials: nextList }, 'Removed');
                    }}
                    className="text-[#863A1F] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-[#2B231D]">FAQs ({draft.faqs.length})</h2>
              {editFaqId && (
                <button type="button" onClick={() => { setEditFaqId(null); setFaqQ(''); setFaqA(''); }} className="text-xs font-mono text-[#863A1F] cursor-pointer">
                  Cancel
                </button>
              )}
            </div>
            <input placeholder="Question" value={faqQ} onChange={(e) => setFaqQ(e.target.value)} className={inputClass} />
            <textarea rows={2} placeholder="Answer..." value={faqA} onChange={(e) => setFaqA(e.target.value)} className={inputClass} />
            <button
              type="button"
              onClick={() => {
                if (!faqQ.trim() || !faqA.trim()) return;
                const nextFaqs = editFaqId
                  ? draft.faqs.map((f) => (f.id === editFaqId ? { ...f, question: faqQ.trim(), answer: faqA.trim() } : f))
                  : [...draft.faqs, { id: `faq_${Date.now()}`, question: faqQ.trim(), answer: faqA.trim() }];
                setDraft({ ...draft, faqs: nextFaqs });
                setEditFaqId(null);
                setFaqQ('');
                setFaqA('');
                void saveDraft({ faqs: nextFaqs }, editFaqId ? 'FAQ Updated' : 'FAQ Added');
              }}
              className="btn-workshop-primary px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
            >
              {editFaqId ? 'Update FAQ' : 'Add FAQ'}
            </button>
            {draft.faqs.map((f) => (
              <div key={f.id} className="p-3 rounded-xl bg-[#F6F1E7] text-xs flex justify-between gap-2">
                <div>
                  <strong>{f.question}</strong>
                  <p className="text-[#5E5146] mt-0.5">{f.answer}</p>
                </div>
                <div className="flex items-start gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditFaqId(f.id);
                      setFaqQ(f.question);
                      setFaqA(f.answer);
                    }}
                    className="text-[#2B231D] cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const nextFaqs = draft.faqs.filter((x) => x.id !== f.id);
                      setDraft({ ...draft, faqs: nextFaqs });
                      void saveDraft({ faqs: nextFaqs }, 'Removed');
                    }}
                    className="text-[#863A1F] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── BLOG (Add & Edit) ──
  if (view === 'cms-blog') {
    return (
      <div className="space-y-6">
        <h1 className="font-serif text-3xl font-bold text-[#2B231D]">Blog &amp; Articles</h1>
        {cmsStatusBar}
        <div className="journal-sheet rounded-2xl p-5 border border-[#D8CCB8] space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-[#2B231D]">
              {editBlogId ? 'Edit Article' : 'New Article'}
            </h2>
            {editBlogId && (
              <button type="button" onClick={() => { setEditBlogId(null); setBlogTitle(''); setBlogExcerpt(''); setBlogPublished(false); }} className="text-xs font-mono text-[#863A1F] cursor-pointer">
                Cancel
              </button>
            )}
          </div>
          <input placeholder="Article Title" value={blogTitle} onChange={(e) => setBlogTitle(e.target.value)} className={inputClass} />
          <textarea rows={3} placeholder="Short excerpt or body..." value={blogExcerpt} onChange={(e) => setBlogExcerpt(e.target.value)} className={inputClass} />
          <AdminCheckbox checked={blogPublished} onChange={setBlogPublished} label="Mark article as Published" />
          <button
            type="button"
            onClick={() => {
              if (!blogTitle.trim()) return;
              const slug = blogTitle.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
              const nextPosts = editBlogId
                ? draft.blogPosts.map((p) =>
                    p.id === editBlogId
                      ? { ...p, title: blogTitle.trim(), slug, excerpt: blogExcerpt.trim(), published: blogPublished }
                      : p
                  )
                : [
                    {
                      id: `post_${Date.now()}`,
                      title: blogTitle.trim(),
                      slug,
                      excerpt: blogExcerpt.trim(),
                      published: blogPublished,
                      createdAt: new Date().toISOString(),
                    },
                    ...draft.blogPosts,
                  ];
              setDraft({ ...draft, blogPosts: nextPosts });
              setEditBlogId(null);
              setBlogTitle('');
              setBlogExcerpt('');
              setBlogPublished(false);
              void saveDraft({ blogPosts: nextPosts }, editBlogId ? 'Article Updated' : 'Article Added');
            }}
            className="btn-workshop-primary px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
          >
            {editBlogId ? 'Update Article' : 'Add Article'}
          </button>
          <div className="space-y-2 pt-2">
            {draft.blogPosts.map((post) => (
              <div key={post.id} className="p-3 rounded-xl bg-[#F6F1E7] flex items-center justify-between gap-2 text-xs">
                <div>
                  <strong className="text-[#2B231D]">{post.title}</strong>
                  <p className="font-mono text-[10px] text-[#8A7B6D]">
                    /{post.slug} • {post.published ? 'Published' : 'Draft'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditBlogId(post.id);
                      setBlogTitle(post.title);
                      setBlogExcerpt(post.excerpt);
                      setBlogPublished(post.published);
                    }}
                    className="text-[#2B231D] cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const nextPosts = draft.blogPosts.filter((x) => x.id !== post.id);
                      setDraft({ ...draft, blogPosts: nextPosts });
                      void saveDraft({ blogPosts: nextPosts }, 'Article Removed');
                    }}
                    className="text-[#863A1F] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── SEO MANAGEMENT ──
  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-bold text-[#2B231D]">SEO Management</h1>
      {cmsStatusBar}
      <div className="journal-sheet rounded-2xl p-6 border border-[#D8CCB8] space-y-4">
        <div>
          <label className="font-mono text-xs uppercase text-[#5E5146] block mb-1">Default Meta Title</label>
          <input value={draft.seoTitle} onChange={(e) => setDraft({ ...draft, seoTitle: e.target.value })} className={inputClass} />
          <span className="font-mono text-[10px] text-[#8A7B6D]">{draft.seoTitle.length} / 60 recommended chars</span>
        </div>
        <div>
          <label className="font-mono text-xs uppercase text-[#5E5146] block mb-1">Default Meta Description</label>
          <textarea rows={3} value={draft.seoDescription} onChange={(e) => setDraft({ ...draft, seoDescription: e.target.value })} className={inputClass} />
          <span className="font-mono text-[10px] text-[#8A7B6D]">{draft.seoDescription.length} / 160 recommended chars</span>
        </div>
      </div>
    </div>
  );
};
