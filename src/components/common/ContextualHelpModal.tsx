import React, { useEffect, useState } from 'react';
import { HelpCircle, Compass, Keyboard, X, ArrowRight } from 'lucide-react';
import { sound } from '../../utils/audio';
import { loadTutorialState, triggerOnboardingReplay } from '../../utils/onboardingService';
import { BASE_TOUR_STEPS } from './OnboardingTour';

interface ContextualHelpModalProps {
  isOpen: boolean;
  activeTab: string;
  onClose: () => void;
  onStartTour: () => void;
}

interface HelpTopic {
  title: string;
  summary: string;
  tips: string[];
}

const HELP_TOPICS: Record<string, HelpTopic> = {
  beranda: {
    title: 'Bantuan: Beranda',
    summary:
      'Beranda menampilkan ringkasan progres harian, bab terakhir yang dipelajari, kartu SRS jatuh tempo, materi favorit, grafik akurasi, dan aktivitas terbaru.',
    tips: [
      'Gunakan tombol Lanjutkan untuk langsung membuka bab terakhir Minna no Nihongo.',
      'Klik SRS atau Favorit di kartu Lanjutkan Belajar untuk ulasan cepat.',
      'Tekan Ctrl + K kapan saja untuk membuka Quick Command Center.',
    ],
  },
  kotoba: {
    title: 'Bantuan: Minna no Nihongo & 10.000 Kosakata',
    summary:
      'Berisi 50 bab Minna no Nihongo (Bab 1–50) sekaligus Vocabulary Learning Center dengan 10.000 kosakata unik JLPT N5–N1, filter status penguasaan, dan Learn Mode.',
    tips: [
      'Gunakan tombol Bank Kosakata N5–N1 (10.000 Kata) untuk menjelajah kosakata per level.',
      'Klik ikon bintang untuk Favorit dan tombol + Smart Review untuk menjadwalkan pengulangan.',
      'Gunakan Furigana ON/OFF di topbar untuk menampilkan atau menyembunyikan cara baca hiragana.',
    ],
  },
  kana: {
    title: 'Bantuan: Hiragana & Katakana',
    summary:
      'Pelajari 155 karakter Hiragana dan 157 karakter Katakana beserta audio pelafalan dan panduan urutan goresan.',
    tips: [
      'Klik setiap kartu huruf untuk mendengarkan pelafalan dan melihat detail goresan.',
      'Tandai huruf yang sudah dikuasai untuk memperbarui progres penguasaan Kana.',
    ],
  },
  kanji: {
    title: 'Bantuan: Kanji N5–N1 (3.894 Karakter)',
    summary:
      'Jelajahi 3.894 karakter Kanji JLPT N5–N1 lengkap dengan On’yomi, Kun’yomi, arti ID/EN, Jukugo, animasi urutan goresan, dan Kanji Mastery Studio.',
    tips: [
      'Gunakan filter level N5–N1, kategori tema, jumlah goresan, atau pencarian.',
      'Klik kartu Kanji untuk membuka detail 5 tab, latihan menulis, catatan pribadi, dan + Review.',
    ],
  },
  grammar: {
    title: 'Bantuan: Tata Bahasa N5–N1',
    summary:
      'Kumpulan pola kalimat dan tata bahasa terstruktur dari level JLPT N5 hingga N1 lengkap dengan contoh penggunaan.',
    tips: [
      'Filter berdasarkan level JLPT untuk fokus pada materi yang sesuai targetmu.',
      'Klik tautan bab terkait jika ingin langsung meninjau bab Minna no Nihongo.',
    ],
  },
  skills: {
    title: 'Bantuan: Skill & Bank JLPT',
    summary:
      'Latih kemampuan Listening, Speaking, Reading, dan Writing serta akses bank soal JLPT N5–N1.',
    tips: [
      'Pilih tab keterampilan yang ingin dilatih dan dengarkan audio pada materi Listening/Speaking.',
      'Aktifkan Furigana bila ingin bantuan membaca teks Jepang.',
    ],
  },
  ssw: {
    title: 'Bantuan: SSW (Tokutei Ginou)',
    summary:
      'Materi persiapan kerja Specified Skilled Worker (SSW) untuk 6 sektor industri beserta istilah kerja, K3, dan persiapan JFT-Basic A2.',
    tips: [
      'Pilih sektor industri yang relevan untuk mempelajari kosakata dan dialog kerja.',
      'Gunakan tombol simulasi JFT-Basic A2 untuk menguji kesiapan ujian.',
    ],
  },
  latihan: {
    title: 'Bantuan: Practice Center & Simulasi Ujian',
    summary:
      'Dilengkapi Latihan Kanji (10 Mode), Tata Bahasa N5–N1, Vocabulary Practice Center, 18 Mode Bab, Dictation, Review Terpadu (SM-2), serta Simulasi JLPT (N5–N1) dan JFT-Basic CBT terpisah.',
    tips: [
      'Jawaban salah otomatis dapat dikirim ke antrean tab Review di menu Latihan untuk diulang terjadwal.',
      'Pada Simulasi JLPT & JFT-Basic, jawaban tersimpan otomatis (autosave) dan timer tahan refresh.',
    ],
  },
  'ai-planner': {
    title: 'Bantuan: Tutor & Rencana Belajar',
    summary:
      'Asisten belajar interaktif dan perencana jadwal untuk membantumu memahami materi dan menyusun rutinitas belajar harian.',
    tips: [
      'Gunakan tutor untuk menanyakan pola kalimat, partikel, atau latihan percakapan.',
      'Ikuti rekomendasi materi yang disesuaikan dengan progres belajarmu.',
    ],
  },
  interview: {
    title: 'Bantuan: AI Interview Simulator',
    summary:
      'Simulasi wawancara kerja bahasa Jepang (General, Self Introduction, Motivation, Part-Time, Japanese Company) dalam mode Teks maupun Suara.',
    tips: [
      'Gunakan bentuk sopan (です・ます・ございます) saat menjawab pertanyaan pewawancara.',
      'Evaluasi lengkap 6 aspek beserta koreksi dan contoh jawaban natural muncul setelah sesi selesai.',
      'Riwayat wawancara tersimpan terisolasi per akun sehingga perkembanganmu dapat dipantau.',
    ],
  },
  analitik: {
    title: 'Bantuan: Analitik & Kalender Aktivitas',
    summary:
      'Pantau total XP, streak, penguasaan per kategori, grafik perkembangan akurasi (7D/30D/90D), dan Kalender Aktivitas Belajar 12 minggu.',
    tips: [
      'Arahkan kursor pada kotak kalender aktivitas untuk melihat jumlah aktivitas di tanggal tertentu.',
      'Klik kategori di Penguasaan Materi untuk langsung melompat ke halaman belajar terkait.',
    ],
  },
  profil: {
    title: 'Bantuan: Profil Pengguna',
    summary:
      'Lihat identitas akun, ubah nama tampilan atau username, serta pantau status sinkronisasi lokal/cloud.',
    tips: [
      'Pengguna Mode Tamu dapat menautkan akun Google/Email kapan saja agar progres tersinkronisasi.',
    ],
  },
  pengaturan: {
    title: 'Bantuan: Pengaturan',
    summary:
      'Atur target belajar harian, target level JLPT, Furigana global, tema Silver Mist / Graphite Noir, notifikasi, akun, dan tur panduan.',
    tips: [
      'Kamu dapat mengulang tur interaktif 7 langkah kapan saja dari bagian Panduan Interaktif.',
    ],
  },
};

const HELP_FAQS: Array<{ q: string; a: string }> = [
  {
    q: 'Apakah progres belajar Mode Tamu bisa dipindahkan ke akun?',
    a: 'Saat Anda menautkan atau masuk dengan akun Google/Email, progres lokal siap digunakan dan disinkronkan ke cloud.',
  },
  {
    q: 'Bagaimana cara menyembunyikan atau memperbesar tulisan Kanji?',
    a: 'Gunakan tombol [あ] Furigana di topbar untuk menyembunyikan bacaan, dan atur Ukuran Teks Jepang (Normal / Besar / Ekstra Besar) di halaman Pengaturan.',
  },
  {
    q: 'Apakah AI Interview Simulator memakai API key yang aman?',
    a: 'Ya, permintaan AI diproses melalui endpoint backend /api/interview sehingga kunci API tidak pernah terekspos di browser. Jika backend belum aktif, mode kurikulum lokal otomatis digunakan.',
  },
  {
    q: 'Apa saja pintasan keyboard yang tersedia di ZENORA?',
    a: 'Tekan Ctrl + K untuk Quick Command Center, serta Space dan angka 1–4 saat membuka modal Review Spasi (SRS).',
  },
];

export const ContextualHelpModal: React.FC<ContextualHelpModalProps> = ({
  isOpen,
  activeTab,
  onClose,
  onStartTour,
}) => {
  const [helpTab, setHelpTab] = useState<'guide' | 'faq'>('guide');
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const topic = HELP_TOPICS[activeTab] || HELP_TOPICS.beranda;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="zenora-contextual-help-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-[var(--bg-card)] border border-[var(--border)] shadow-[var(--card-hover-shadow)] p-5 sm:p-6 space-y-4 text-left animate-modal-pop"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center shrink-0">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2
                id="zenora-contextual-help-title"
                className="text-base font-black text-[var(--text-primary)] font-['Manrope'] truncate"
              >
                {topic.title}
              </h2>
              <p className="text-[11px] text-[var(--text-secondary)]">Panduan kontekstual halaman aktif</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-secondary)] cursor-pointer"
            aria-label="Tutup Bantuan"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)]">
          <button
            type="button"
            onClick={() => setHelpTab('guide')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              helpTab === 'guide'
                ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            Panduan Halaman
          </button>
          <button
            type="button"
            onClick={() => setHelpTab('faq')}
            className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
              helpTab === 'faq'
                ? 'bg-[var(--primary)] text-[var(--primary-foreground)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            FAQ &amp; Pintasan
          </button>
        </div>

        {helpTab === 'guide' ? (
          <>
            <p className="text-xs sm:text-[13px] text-[var(--text-secondary)] leading-relaxed">
              {topic.summary}
            </p>

            <div className="p-3.5 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-primary)]">
                Tips Cepat
              </p>
              <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                {topic.tips.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] mt-1.5 shrink-0" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold uppercase tracking-wider text-[var(--text-primary)]">
                  Explore Features · Panduan Per Fitur
                </span>
                <span className="text-[var(--accent)] font-bold">
                  {loadTutorialState().completed_tutorial_steps.length}/{BASE_TOUR_STEPS.length} selesai
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {BASE_TOUR_STEPS.map((step) => (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      onClose();
                      triggerOnboardingReplay(step.id);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] hover:border-[var(--accent)] text-[10px] font-bold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    {step.badge}
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
            {HELP_FAQS.map((item) => (
              <div
                key={item.q}
                className="p-3 rounded-xl bg-[var(--surface-secondary)] border border-[var(--border)] space-y-1"
              >
                <p className="text-xs font-bold text-[var(--text-primary)]">{item.q}</p>
                <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)] px-1">
          <span className="inline-flex items-center gap-1.5">
            <Keyboard className="w-3.5 h-3.5 text-[var(--accent)]" />
            <span>Quick Command Center</span>
          </span>
          <kbd className="px-2 py-0.5 rounded-md bg-[var(--surface-secondary)] border border-[var(--border)] font-mono text-[10px] font-bold text-[var(--text-primary)]">
            Ctrl + K
          </kbd>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--divider)]">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="px-3.5 py-2 rounded-full bg-[var(--surface-secondary)] hover:bg-[var(--border)] border border-[var(--border)] text-xs font-bold text-[var(--text-primary)] cursor-pointer"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
              onStartTour();
            }}
            className="px-4 py-2 rounded-full bg-[var(--primary)] hover:bg-[var(--primary-hover)] text-[var(--primary-foreground)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Mulai Tur Interaktif</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
