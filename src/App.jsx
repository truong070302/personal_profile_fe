import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaFacebook, FaGithub, FaLinkedin } from "react-icons/fa";
import { SiGmail } from "react-icons/si";
const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000/api';
const DEMO_EMAIL = 'admin@example.com';
const DEMO_PASS = 'admin123';

async function api(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error((await res.json()).message || 'API error');
  return res.json();
}
const PROFILE = {
  name: "Hà Huy Trường",
  role: "Backend Intern",
  email: "huytruong071102@gmail.com",
  phone: "0355490669",
  location: "17 ngõ 233 Phùng Khoang, Nam Từ Liêm, Hà Nội",
  socials: {
    facebook: "https://www.facebook.com/truongchamngoan.07.03"},
  heroTagline:
    "Mục tiêu ngắn hạn: Thực tập Backend (Java/Spring/SQL), học hỏi từ dự án thực tế và đóng góp giá trị.",
  about:
    "Sinh viên năm 4 Học viện Kỹ thuật Mật mã. Mục tiêu 1–2 năm trở thành backend developer vững; 3 năm rèn năng lực lãnh đạo, tối ưu hệ thống. Stack: Java/Spring/SQL, có nền tảng JS/Node, HTML/CSS/React.",
  
};

const Container = ({ children }) => (
  <div className="mx-auto max-w-6xl px-4 md:px-6 lg:px-8">{children}</div>
);

const Section = ({ id, title, subtitle, children }) => (
  <section id={id} className="py-16 md:py-24">
    <Container>
      <motion.h2 className="text-3xl md:text-4xl font-bold tracking-tight"
        initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }} transition={{ duration: 0.6 }}>{title}</motion.h2>
      {subtitle && <motion.p className="mt-2 text-muted-foreground"
        initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
        viewport={{ once: true }} transition={{ delay: 0.1 }}>{subtitle}</motion.p>}
      <div className="mt-8">{children}</div>
    </Container>
  </section>
);

const Card = ({ children, className = '' }) => (
  <motion.div className={`rounded-2xl shadow-sm border bg-white/60 dark:bg-zinc-900/60 backdrop-blur p-6 ${className}`}
    initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }} transition={{ duration: 0.5 }}>
    {children}
  </motion.div>
);


const FooterIcon = ({ href, title, children }) => (
  <a
    href={href}
    title={title}
    target={href?.startsWith("http") ? "_blank" : undefined}
    rel="noreferrer"
    className="h-9 w-9 inline-flex items-center justify-center rounded-full
               bg-white/90 dark:bg-zinc-900/70 border border-rose-200/60
               text-rose-600 hover:text-fuchsia-600 shadow hover:shadow-lg
               hover:-translate-y-0.5 transition"
  >
    {children}
  </a>
);

const Badge = ({ children }) => (
  <span className="inline-flex items-center rounded-full border border-rose-200 bg-rose-50
                    px-3 py-1 text-xs font-medium text-rose-700
                    dark:bg-fuchsia-950/40 dark:border-fuchsia-700/40 dark:text-fuchsia-200">
    {children}
  </span>
);

const Button = ({ children, onClick, as = 'button', href, type = 'button', variant = 'outline' }) => {
  const Comp = as;
  const props = as === 'a' ? { href, target: href?.startsWith('http') ? '_blank' : undefined } : { type, onClick };
  const base = "inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2 text-sm font-semibold transition active:scale-[.98]";
  const styles = variant === "primary"
    ? "bg-gradient-to-r from-rose-500 to-fuchsia-600 text-white shadow hover:shadow-lg border-0"
    : "border hover:shadow-md bg-white/70 dark:bg-zinc-900/70";
  return <Comp {...props} className={`${base} ${styles}`}>{children}</Comp>;
};

const SocialIcon = ({ href, title, children }) => (
  <a
    href={href}
    title={title}
    target={href?.startsWith("http") ? "_blank" : undefined}
    className="h-10 w-10 inline-flex items-center justify-center rounded-full
               bg-white/80 dark:bg-zinc-900/70 border border-rose-200/60
               text-rose-600 hover:text-fuchsia-600 shadow hover:shadow-lg
               hover:-translate-y-0.5 transition"
    rel="noreferrer"
  >
    {children}
  </a>
);

export default function PortfolioApp() {
  const [token, setToken] = useState('');
  const [skills, setSkills] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [contactState, setContactState] = useState({ status: 'idle', msg: '' });

  useEffect(() => { (async () => {
    try {
      const cached = localStorage.getItem('cv_token');
      let tk = cached || '';
      if (!tk) {
        const login = await api('/auth/login', { method: 'POST', body: { email: DEMO_EMAIL, password: DEMO_PASS } });
        tk = login.token; localStorage.setItem('cv_token', tk);
      }
      setToken(tk);
    } catch (e) { console.error(e); }
  })(); }, []);

  useEffect(() => {
    if (!token) return;
    (async () => {
      try {
        const [sk, pj] = await Promise.all([ api('/skills', { token }), api('/projects', { token }) ]);
        setSkills(sk.data || []); setProjects(pj.data || []);
      } catch (e) { console.error(e); } finally { setLoading(false); }
    })();
  }, [token]);

  const skillByLevel = useMemo(() => {
    const g = { Expert: [], Advanced: [], Intermediate: [], Beginner: [] };
    for (const s of skills) (g[s.level] || (g[s.level] = [])).push(s);
    return g;
  }, [skills]);

  return (
   <div className="min-h-screen bg-gradient-to-b from-rose-50 via-pink-50 to-fuchsia-100
                dark:from-fuchsia-950 dark:via-fuchsia-900 dark:to-rose-900
                text-zinc-900 dark:text-zinc-100">
      <Nav />
      <Hero />
      <Section id="about" title="Về tôi" subtitle="Web Developer – yêu thích build sản phẩm gọn nhẹ & scalable.">
        <Card>
  <p>{PROFILE.about}</p>

  <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
    <li><b>Email:</b> <a className="underline" href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a></li>
    <li><b>Điện thoại:</b> {PROFILE.phone}</li>
    <li><b>Địa chỉ:</b> {PROFILE.location}</li>
    <li>
      <b>Facebook:</b>{" "}
      <a className="underline" href={PROFILE.socials.facebook} target="_blank" rel="noreferrer">
        {PROFILE.socials.facebook}
      </a>
    </li>
  </ul>
</Card>

      </Section>

      <Section id="skills" title="Kỹ năng" subtitle="Tự động lấy từ API /skills">
        {loading ? <SkeletonRows /> : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Object.entries(skillByLevel).map(([level, list]) => (
              <Card key={level}>
                <div className="flex items-center justify-between"><h3 className="text-xl font-semibold">{level}</h3><Badge>{list.length} skills</Badge></div>
                <ul className="mt-4 space-y-3">
                  {list.map((s) => (
                    <li key={s._id} className="flex items-center justify-between">
                      <span className="truncate">{s.name}</span>
                      <motion.div initial={{ width: 0 }} whileInView={{ width: '60%' }} viewport={{ once: true }} transition={{ duration: 0.6 }}
                        className="h-2 rounded-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden w-3/5">
                        <div className="h-full w-full bg-zinc-900/80 dark:bg-white/80" />
                      </motion.div>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        )}
      </Section>

      <Section id="projects" title="Dự án" subtitle="Tự động lấy từ API /projects">
        {loading ? <SkeletonCards /> : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence>
              {projects.map((p) => (
                <motion.div key={p._id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} viewport={{ once: true }}>
                  <Card className="h-full">
                    {p.imageUrl && <div className="mb-4 overflow-hidden rounded-xl aspect-video bg-zinc-100 dark:bg-zinc-800">
                      <img src={p.imageUrl} alt={p.title} className="h-full w-full object-cover" />
                    </div>}
                    <h3 className="text-lg font-semibold">{p.title}</h3>
                    <p className="mt-2 text-sm text-muted-foreground min-h-[3rem]">{p.description}</p>
                    {p.techStack && <div className="mt-3 flex flex-wrap gap-2">{p.techStack.split(',').map((t) => <Badge key={t.trim()}>{t.trim()}</Badge>)}</div>}
                    <div className="mt-4 flex gap-3">
                      {p.repoUrl && (<Button as="a" href={p.repoUrl}>GitHub</Button>)}
                      {p.demoUrl && (<Button as="a" href={p.demoUrl}>Live Demo</Button>)}
                    </div>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </Section>

      <Section id="contact" title="Liên hệ" subtitle="Gửi tin nhắn – sẽ lưu vào DB và (nếu cấu hình) gửi mail">
        <ContactForm onDone={(ok, msg) => setContactState({ status: ok ? 'ok' : 'fail', msg })} />
        <AnimatePresence>
          {contactState.status !== 'idle' && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
              className={`mt-3 text-sm ${contactState.status === 'ok' ? 'text-green-600' : 'text-red-600'}`}>
              {contactState.msg}
            </motion.div>
          )}
        </AnimatePresence>
      </Section>

      <Footer />
    </div>
  );
}

function Nav() {
  const [open, setOpen] = useState(false);
  const links = [
    { href: '#about', label: 'About' },
    { href: '#skills', label: 'Skills' },
    { href: '#projects', label: 'Projects' },
    { href: '#contact', label: 'Contact' },
  ];
  return (
    <div className="sticky top-0 z-50 w-full backdrop-blur bg-white/60 dark:bg-zinc-950/60 border-b">
      <Container>
        <div className="flex h-14 items-center justify-between">
          <a href="#" className="font-extrabold tracking-tight text-lg bg-gradient-to-r from-rose-600 to-fuchsia-600 bg-clip-text text-transparent">
  {PROFILE.name}
</a>

          <div className="hidden md:flex gap-6 text-sm">
            {links.map((l) => (<a key={l.href} href={l.href} className="hover:opacity-80 transition">{l.label}</a>))}
          </div>
          <button className="md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Menu">☰</button>
        </div>
      </Container>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="md:hidden border-t">
            <Container>
              <div className="flex flex-col py-2">
                {links.map((l) => (<a key={l.href} href={l.href} className="py-2" onClick={() => setOpen(false)}>{l.label}</a>))}
              </div>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function Hero() {
  return (
    <header className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10 opacity-30 select-none">
        <div className="absolute -top-24 -right-16 h-72 w-72 rounded-full bg-gradient-to-br from-zinc-300 to-zinc-100 blur-3xl dark:from-zinc-700 dark:to-zinc-900" />
        <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-gradient-to-br from-zinc-300 to-zinc-100 blur-3xl dark:from-zinc-700 dark:to-zinc-900" />
      </div>
      <Container>
        <div className="py-20 md:py-28">
          <motion.h1
            className="text-4xl md:text-6xl font-extrabold leading-tight"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {PROFILE.name} — {PROFILE.role}
          </motion.h1>

          <motion.p
            className="mt-4 text-lg md:text-xl text-muted-foreground max-w-2xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            {PROFILE.heroTagline}
          </motion.p>

          <motion.div
            className="mt-8 flex gap-3"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Button as="a" href="#projects">Xem dự án</Button>
            <Button as="a" href="#contact">Liên hệ</Button>
          </motion.div>
        </div>
      </Container>
    </header>
  );
}


function ContactForm({ onDone }) {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [pending, setPending] = useState(false);
  async function submit(e) {
    e.preventDefault(); setPending(true);
    try { await api('/contact', { method: 'POST', body: form });
      setForm({ name: '', email: '', subject: '', message: '' });
      onDone?.(true, 'Đã gửi! Cảm ơn bạn – mình sẽ phản hồi sớm.'); }
    catch (err) { onDone?.(false, err.message || 'Gửi thất bại'); }
    finally { setPending(false); }
  }
  return (
    <Card>
      <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div><label className="text-sm">Họ tên</label>
          <input className="mt-1 w-full rounded-xl border px-3 py-2 bg-white/70 dark:bg-zinc-900/70" required
            value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
        <div><label className="text-sm">Email</label>
          <input type="email" className="mt-1 w-full rounded-xl border px-3 py-2 bg-white/70 dark:bg-zinc-900/70" required
            value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
        <div className="md:col-span-2"><label className="text-sm">Chủ đề</label>
          <input className="mt-1 w-full rounded-xl border px-3 py-2 bg-white/70 dark:bg-zinc-900/70"
            value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} /></div>
        <div className="md:col-span-2"><label className="text-sm">Nội dung</label>
          <textarea className="mt-1 w-full rounded-xl border px-3 py-2 bg-white/70 dark:bg-zinc-900/70 min-h-[120px]" required
            value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></div>
        <div><Button type="submit">{pending ? 'Đang gửi…' : 'Gửi liên hệ'}</Button></div>
      </form>
    </Card>
  );
}

function Footer() {
  return (
    <footer className="relative mt-16">
      {/* vạch gradient mảnh ở viền trên */}
      <div className="pointer-events-none absolute inset-x-0 -top-px h-px
                      bg-gradient-to-r from-transparent via-rose-400/60 to-transparent" />
      {/* nền nhẹ hồng ở footer */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b
                      from-transparent to-rose-50/60 dark:to-fuchsia-950/20" />
      <Container>
        <div className="py-10 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            © {new Date().getFullYear()} {PROFILE.name}. All rights reserved.
          </p>

          {/* thanh icon mạng xã hội */}
          <div className="flex items-center gap-3">
            <FooterIcon href={`mailto:${PROFILE.email}`} title="Gửi email">
              <SiGmail size={18} />
            </FooterIcon>
            {PROFILE.socials.facebook && (
              <FooterIcon href={PROFILE.socials.facebook} title="Facebook">
                <FaFacebook size={18} />
              </FooterIcon>
            )}
            {PROFILE.socials.linkedin && (
              <FooterIcon href={PROFILE.socials.linkedin} title="LinkedIn">
                <FaLinkedin size={18} />
              </FooterIcon>
            )}
            {PROFILE.socials.github && (
              <FooterIcon href={PROFILE.socials.github} title="GitHub">
                <FaGithub size={18} />
              </FooterIcon>
            )}
          </div>
        </div>
      </Container>
    </footer>
  );
}


function SkeletonRows() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="rounded-2xl border p-6 animate-pulse">
          <div className="h-5 w-1/3 bg-zinc-200 dark:bg-zinc-800 rounded" />
          <div className="mt-4 space-y-3">
            {Array.from({ length: 4 }).map((_, j) => (
              <div key={j} className="h-3 w-full bg-zinc-200 dark:bg-zinc-800 rounded" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function SkeletonCards() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-2xl border p-6 animate-pulse">
          <div className="aspect-video rounded-xl bg-zinc-200 dark:bg-zinc-800" />
          <div className="mt-4 h-5 w-2/3 rounded bg-zinc-200 dark:bg-zinc-800" />
          <div className="mt-2 h-3 w-full rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>
      ))}
    </div>
  );
}
