import Link from "next/link"
import { BookOpen, Compass, Heart, Lightbulb, ShieldCheck, Sparkles, Star } from "lucide-react"

const subjects = [
  ["Matematika", "Bilangan, operasi hitung, pola, pengukuran, geometri, dan pemecahan masalah.", "bg-violet-100 text-violet-700"],
  ["Bahasa Inggris", "Kosakata, listening, membaca, percakapan, dan menulis bertahap.", "bg-sky-100 text-sky-700"],
  ["Bahasa Indonesia", "Membaca, memahami teks, kosakata, dan menyampaikan gagasan.", "bg-amber-100 text-amber-700"],
  ["IPAS", "Mengamati alam, tubuh, lingkungan, dan kehidupan sehari-hari.", "bg-emerald-100 text-emerald-700"],
  ["Pendidikan Pancasila", "Nilai, tanggung jawab, aturan, dan hidup bersama.", "bg-rose-100 text-rose-700"],
  ["Seni & Budaya", "Kreativitas, ekspresi, apresiasi, dan eksplorasi karya.", "bg-fuchsia-100 text-fuchsia-700"],
]

export function BanafshaLandingPage() {
  return (
    <main className="min-h-svh overflow-hidden bg-[#f7f8ff] text-slate-900">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <Link href="/landing" className="flex items-center gap-3 font-black tracking-tight">
          <span className="grid size-11 place-items-center rounded-2xl bg-indigo-600 text-2xl text-white shadow-lg">✦</span>
          <span className="text-xl">BANAFSHA <span className="block text-[10px] font-bold tracking-[.22em] text-indigo-600">LEARNING ADVENTURE</span></span>
        </Link>
        <nav className="flex items-center gap-3">
          <Link href="/sign-in" className="rounded-xl px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-white">Masuk</Link>
          <Link href="/sign-up" className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-extrabold text-white shadow-md hover:bg-indigo-700">Buat akun</Link>
        </nav>
      </header>

      <section className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-10 sm:px-8 lg:grid-cols-[1.1fr_.9fr] lg:pb-24 lg:pt-16">
        <div className="absolute -left-32 top-0 size-80 rounded-full bg-violet-200/50 blur-3xl" />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white px-4 py-2 text-xs font-extrabold tracking-wide text-indigo-700 shadow-sm"><Sparkles size={15}/> BELAJAR DENGAN RASA INGIN TAHU</span>
          <h1 className="mt-6 max-w-3xl text-4xl font-black leading-[1.08] tracking-tight sm:text-6xl">Petualangan kecil, <span className="text-indigo-600">kemampuan besar.</span></h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">BANAFSHA membantu anak belajar dengan latihan yang beragam, materi bertahap, dan perjalanan belajar yang menghargai setiap usaha—tanpa timer dan tanpa nyawa.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/sign-up" className="rounded-2xl bg-indigo-600 px-6 py-4 text-sm font-extrabold text-white shadow-xl shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700">Mulai belajar <span aria-hidden>→</span></Link>
            <Link href="/sign-in" className="rounded-2xl border border-slate-200 bg-white px-6 py-4 text-sm font-extrabold text-slate-700 hover:border-indigo-200">Saya sudah punya akun</Link>
          </div>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-slate-600">
            <span className="inline-flex items-center gap-2"><Heart size={16} className="text-rose-500"/> Belajar tanpa tekanan</span>
            <span className="inline-flex items-center gap-2"><ShieldCheck size={16} className="text-emerald-600"/> Riwayat belajar tersimpan</span>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-lg">
          <div className="absolute inset-8 rounded-[3rem] bg-indigo-200/70 blur-2xl" />
          <div className="relative rounded-[2.5rem] border border-white bg-white p-5 shadow-2xl shadow-indigo-200/70 sm:p-7">
            <div className="flex items-center justify-between"><div><p className="text-xs font-black uppercase tracking-[.2em] text-indigo-600">Peta petualangan</p><p className="mt-1 text-xl font-black">Pilih dunia belajar</p></div><span className="grid size-12 place-items-center rounded-2xl bg-amber-100 text-2xl">🦉</span></div>
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-3xl bg-violet-600 p-5 text-white"><span className="text-3xl">➗</span><p className="mt-4 font-extrabold">Matematika</p><p className="mt-1 text-xs text-violet-100">Angka & logika</p></div>
              <div className="rounded-3xl bg-sky-500 p-5 text-white"><span className="text-3xl">🔤</span><p className="mt-4 font-extrabold">English</p><p className="mt-1 text-xs text-sky-100">Words & stories</p></div>
              <div className="rounded-3xl bg-emerald-500 p-5 text-white"><span className="text-3xl">🌱</span><p className="mt-4 font-extrabold">IPAS</p><p className="mt-1 text-xs text-emerald-100">Jelajah sekitar</p></div>
              <div className="rounded-3xl bg-amber-400 p-5 text-amber-950"><span className="text-3xl">🎨</span><p className="mt-4 font-extrabold">Seni & Budaya</p><p className="mt-1 text-xs text-amber-900/70">Kreasi & ekspresi</p></div>
            </div>
            <div className="mt-4 flex items-center gap-3 rounded-2xl bg-indigo-50 p-4"><span className="grid size-10 place-items-center rounded-xl bg-white text-amber-500"><Star fill="currentColor"/></span><div><p className="text-sm font-extrabold">Setiap usaha berarti</p><p className="text-xs text-slate-500">Progres tumbuh selangkah demi selangkah.</p></div></div>
          </div>
        </div>
      </section>

      <section className="bg-white px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto max-w-2xl text-center"><p className="text-xs font-black uppercase tracking-[.2em] text-indigo-600">Ruang belajar</p><h2 className="mt-3 text-3xl font-black sm:text-4xl">Banyak hal seru untuk dijelajahi</h2><p className="mt-4 leading-7 text-slate-600">Materi disusun bertahap, dengan jalur penguatan dan pengayaan sesuai kesiapan anak.</p></div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {subjects.map(([name, description, tone], index) => <article key={name} className="rounded-3xl border border-slate-100 bg-[#fbfbff] p-6 transition hover:-translate-y-1 hover:shadow-lg"><span className={`grid size-12 place-items-center rounded-2xl ${tone}`}>{[<BookOpen key="b"/>,<Lightbulb key="l"/>,<Compass key="c"/>,<Heart key="h"/>,<ShieldCheck key="s"/>,<Star key="t"/>][index]}</span><h3 className="mt-4 text-lg font-extrabold">{name}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{description}</p></article>)}
          </div>
        </div>
      </section>
      <section className="px-5 py-16 sm:px-8"><div className="mx-auto max-w-5xl rounded-[2rem] bg-indigo-950 px-7 py-10 text-center text-white sm:px-12 sm:py-14"><p className="text-xs font-black uppercase tracking-[.2em] text-indigo-200">Mulai dari langkah sederhana</p><h2 className="mt-3 text-3xl font-black sm:text-4xl">Siap membuka petualangan belajar?</h2><p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-indigo-100">Masuk ke ruang belajar BANAFSHA dan lanjutkan perjalanan dari kemampuan yang sudah dimiliki anak.</p><Link href="/sign-in" className="mt-7 inline-flex rounded-2xl bg-amber-300 px-6 py-4 text-sm font-extrabold text-indigo-950 hover:bg-amber-200">Masuk ke BANAFSHA →</Link></div></section>
      <footer className="border-t border-slate-200 bg-white px-5 py-7 text-center text-xs text-slate-500">© {new Date().getFullYear()} BANAFSHA Learning Adventure. Belajar dengan gembira, bertumbuh dengan percaya diri.</footer>
    </main>
  )
}
