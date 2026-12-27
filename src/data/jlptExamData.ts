import { ExamPackage } from '../types';

export const JLPT_EXAM_PACKAGES: ExamPackage[] = [
  // =========================================================================
  // 1. JLPT N5 — SIMULASI RESMI LENGKAP (Minna no Nihongo Bab 1–25 & Kanji N5)
  // =========================================================================
  {
    id: 'JLPT_N5',
    title: 'JLPT N5 · Simulasi Latihan',
    level: 'N5',
    subtitle: 'Simulasi Latihan Tingkat Pemula (Bukan Soal Resmi JLPT)',
    description: 'Simulasi latihan internal ZENORA untuk tingkat N5: mencakup Huruf & Kosakata (文字・語彙), Tata Bahasa & Membaca (文法・読解) termasuk soal susun bintang ★, dan Mendengarkan (聴解).',
    totalTimeMinutes: 90,
    totalQuestions: 20,
    maxScore: 180,
    passingScore: 80,
    badgeColor: '#10B981',
    sections: [
      {
        id: 'n5_sec_1',
        type: 'gengo_chishiki',
        title: 'Huruf & Kosakata',
        japaneseTitle: '言語知識（文字・語彙）',
        timeLimitMinutes: 20,
        passingScore: 19,
        maxScore: 60,
        instructions: 'Pilihlah satu jawaban yang paling tepat (1, 2, 3, atau 4) untuk setiap nomor pertanyaan.',
        questions: [
          // Mondai 1: 漢字読み (Cara Baca Kanji)
          {
            id: 'n5_q1',
            mondaiNumber: 1,
            mondaiTitle: '問題１　___の ことばは ひらがなで どう かきますか。１・２・３・４から いちばん いい ものを ひとつ えらんで ください。',
            questionNumber: 1,
            questionText: 'わたしは 毎朝 ６時に <u>起きます</u>。',
            options: ['ねます', 'おきます', 'いきます', 'きます'],
            correctAnswerIndex: 1,
            explanation: '「起きます」 memiliki cara baca 「おきます」 (bangun tidur). ねます = 寝ます (tidur), いきます = 行きます (pergi), きます = 来ます (datang).',
            indonesianTranslation: 'Saya bangun jam 6 setiap pagi.'
          },
          {
            id: 'n5_q2',
            mondaiNumber: 1,
            mondaiTitle: '問題１　___の ことばは ひらがなで どう かきますか。１・２・３・４から いちばん いい ものを ひとつ えらんで ください。',
            questionNumber: 2,
            questionText: 'きのう、駅の まえで <u>友だち</u>に 会いました。',
            options: ['ともだち', 'きょうだい', 'かぞく', 'せんせい'],
            correctAnswerIndex: 0,
            explanation: '「友だち」 dibaca 「ともだち」 (teman/sahabat). きょうだい = 兄弟 (saudara kandung), かぞく = 家族 (keluarga), せんせい = 先生 (guru).',
            indonesianTranslation: 'Kemarin, saya bertemu teman di depan stasiun.'
          },
          {
            id: 'n5_q3',
            mondaiNumber: 1,
            mondaiTitle: '問題１　___の ことばは ひらがなで どう かきますか。１・２・３・４から いちばん いい ものを ひとつ えらんで ください。',
            questionNumber: 3,
            questionText: 'あの <u>白い</u> 車は 田中さんの です。',
            options: ['くろい', 'あかい', 'しろい', 'あおい'],
            correctAnswerIndex: 2,
            explanation: '「白い」 dibaca 「しろい」 (putih). くろい = 黒い (hitam), あかい = 赤い (merah), あおい = 青い (biru).',
            indonesianTranslation: 'Mobil putih itu adalah milik Sdr. Tanaka.'
          },
          {
            id: 'n5_q4',
            mondaiNumber: 1,
            mondaiTitle: '問題１　___の ことばは ひらがなで どう かきますか。１・２・３・４から いちばん いい ものを ひとつ えらんで ください。',
            questionNumber: 4,
            questionText: '机の うえに 辞書が <u>三冊</u> あります。',
            options: ['さんさつ', 'さんぼん', 'さんまい', 'さんびき'],
            correctAnswerIndex: 0,
            explanation: 'Buku dan majalah dihitung dengan satuan kata bantu bilangan 冊 (さつ). 3 buah buku = 三冊 (さんさつ).',
            indonesianTranslation: 'Di atas meja ada tiga buah kamus.'
          },

          // Mondai 2: 表記 (Menulis Kanji)
          {
            id: 'n5_q5',
            mondaiNumber: 2,
            mondaiTitle: '問題２　___の ことばは どう かきますか。１・２・３・４から いちばん いい ものを ひとつ えらんで ください。',
            questionNumber: 5,
            questionText: '郵便局で <u>てがみ</u>を 出しました。',
            options: ['紙手', '手紙', '切手', '白手'],
            correctAnswerIndex: 1,
            explanation: '「てがみ」 ditulis dengan kanji 「手紙」 (surat). 切手 (きって = perangko).',
            indonesianTranslation: 'Saya mengirim surat di kantor pos.'
          },
          {
            id: 'n5_q6',
            mondaiNumber: 2,
            mondaiTitle: '問題２　___の ことばは どう かきますか。１・２・３・４から いちばん いい ものを ひとつ えらんで ください。',
            questionNumber: 6,
            questionText: 'きょうは つめたい <u>みず</u>を たくさん 飲みました。',
            options: ['木', '水', '火', '金'],
            correctAnswerIndex: 1,
            explanation: '「みず」 ditulis dengan kanji 「水」 (air). 木 = pohon, 火 = api, 金 = emas/uang.',
            indonesianTranslation: 'Hari ini saya minum banyak air dingin.'
          },

          // Mondai 3: 文脈規定 (Penggunaan Kata dalam Konteks)
          {
            id: 'n5_q7',
            mondaiNumber: 3,
            mondaiTitle: '問題３　（　）に なにを 入れますか。１・２・３・４から いちばん いい ものを ひとつ えらんで ください。',
            questionNumber: 7,
            questionText: '部屋が くらいですから、（　）を つけて ください。',
            options: ['テレビ', 'ドア', 'でんき', 'まど'],
            correctAnswerIndex: 2,
            explanation: 'Konteks kalimat: "Karena kamar gelap (くらいですから)...", maka tindakan yang tepat adalah menyalakan lampu: でんき (電気) を つけて ください.',
            indonesianTranslation: 'Karena ruangan gelap, tolong nyalakan lampu.'
          },
          {
            id: 'n5_q8',
            mondaiNumber: 3,
            mondaiTitle: '問題３　（　）に なにを 入れますか。１・２・３・４から いちばん いい ものを ひとつ えらんで ください。',
            questionNumber: 8,
            questionText: 'あした テストが ありますから、きょうは しっかり （　）します。',
            options: ['さんぽ', 'べんきょう', 'かいもの', 'りょこう'],
            correctAnswerIndex: 1,
            explanation: 'Konteks: "Karena besok ada ujian (テストが ありますから)...", tindakan yang logis adalah belajar: べんきょう (勉強) します.',
            indonesianTranslation: 'Karena besok ada ujian, hari ini saya akan belajar dengan sungguh-sungguh.'
          },

          // Mondai 4: 言い換え類義 (Padanan Kata / Parafrasa)
          {
            id: 'n5_q9',
            mondaiNumber: 4,
            mondaiTitle: '問題４　___の ぶんと だいたい おなじ いみの ぶんが あります。１・２・３・４から いちばん いい ものを ひとつ えらんで ください。',
            questionNumber: 9,
            questionText: '<u>きのうは 日曜日でした。</u>',
            options: [
              'おとといは 土曜日でした。',
              'おとといは 月曜日でした。',
              'あしたは 月曜日です。',
              'きょうは 土曜日です。'
            ],
            correctAnswerIndex: 0,
            explanation: 'Jika kemarin adalah hari Minggu (きのうは日曜日), maka hari sebelum kemarin (dua hari lalu / おととい) pasti hari Sabtu (土曜日). Jawaban 1 adalah padanan yang paling tepat secara kronologi.',
            indonesianTranslation: 'Kemarin adalah hari Minggu.'
          },
          {
            id: 'n5_q10',
            mondaiNumber: 4,
            mondaiTitle: '問題４　___の ぶんと だいたい おなじ いみの ぶんが あります。１・２・３・４から いちばん いい ものを ひとつ えらんで ください。',
            questionNumber: 10,
            questionText: '<u>この りょうりは からいです。</u>',
            options: [
              'この りょうりは あまく ないです。',
              'この りょうりは まずい です。',
              'この りょうりは つめたい です。',
              'この りょうりは おいしく ないです。'
            ],
            correctAnswerIndex: 0,
            explanation: '「からい」(pedas) berlawanan dengan 「あまい」(manis). Masakan yang pedas berarti masakan tersebut tidak manis (あまく ないです).',
            indonesianTranslation: 'Masakan ini pedas.'
          }
        ]
      },

      // SEKSI 2: 文法・読解 (TATA BAHASA & MEMBACA)
      {
        id: 'n5_sec_2',
        type: 'bunpou_dokkai',
        title: 'Tata Bahasa & Membaca',
        japaneseTitle: '言語知識（文法）・読解',
        timeLimitMinutes: 40,
        passingScore: 19,
        maxScore: 60,
        instructions: 'Pilihlah satu jawaban yang paling tepat. Untuk soal susun kalimat ★, tentukan pilihan kata yang menempati posisi tanda bintang ★.',
        questions: [
          // Mondai 1: 文法形式 (Pilihan Tata Bahasa / Partikel)
          {
            id: 'n5_q11',
            mondaiNumber: 1,
            mondaiTitle: '問題１　（　）に なにを 入れますか。１・２・３・４から いちばん いい ものを ひとつ えらんで ください。',
            questionNumber: 11,
            questionText: 'わたしは 来週 家族（　）いっしょに 日本へ 行きます。',
            options: ['に', 'で', 'と', 'を'],
            correctAnswerIndex: 2,
            explanation: 'Pola 「[Orang] と いっしょに」 bermakna "bersama dengan [orang]". Partikel yang tepat adalah 「と」.',
            indonesianTranslation: 'Minggu depan saya akan pergi ke Jepang bersama dengan keluarga.'
          },
          {
            id: 'n5_q12',
            mondaiNumber: 1,
            mondaiTitle: '問題１　（　）に なにを 入れますか。１・２・３・４から いちばん いい ものを ひとつ えらんで ください。',
            questionNumber: 12,
            questionText: '図書館で 本を（　）から、公園へ 行きました。',
            options: ['借り', '借りて', '借りた', '借りる'],
            correctAnswerIndex: 1,
            explanation: 'Pola 「~て から」 bermakna "setelah melakukan ~". Bentuk te dari 借ります (kelompok 2) adalah 「借りて」.',
            indonesianTranslation: 'Setelah meminjam buku di perpustakaan, saya pergi ke taman.'
          },
          {
            id: 'n5_q13',
            mondaiNumber: 1,
            mondaiTitle: '問題１　（　）に なにを 入れますか。１・２・３・４から いちばん いい ものを ひとつ えらんで ください。',
            questionNumber: 13,
            questionText: 'ここへ 入って（　）いけません。あぶないですから。',
            options: ['は', 'も', 'が', 'を'],
            correctAnswerIndex: 0,
            explanation: 'Pola larangan baku: 「~ては いけません」 (tidak boleh melakukan ~). Partikel pengisi adalah 「は」 (dibaca wa).',
            indonesianTranslation: 'Tidak boleh masuk ke sini. Karena berbahaya.'
          },

          // Mondai 2: 文の組み立て ★ (Menyusun Kalimat Bintang)
          {
            id: 'n5_q14',
            mondaiNumber: 2,
            mondaiTitle: '問題２　★に 入る ものは どれですか。１・２・３・４から いちばん いい ものを ひとつ えらんで ください。',
            questionNumber: 14,
            questionText: 'あした　____　____　★　____　ませんか。',
            options: ['いっしょに', 'えいがを', '見に', '行き'],
            correctAnswerIndex: 2, // Posisi bintang ★ jatuh di nomor 3 (見に)
            isStarQuestion: true,
            starSlots: ['いっしょに', 'えいがを', '見に', '行き'],
            explanation: 'Urutan susunan kalimat yang benar: 「あした [いっしょに] [えいがを] ★[見に] [行き] ませんか。」 Urutan nomor: 1 → 2 → 3 → 4. Bagian yang menempati posisi bintang ★ adalah nomor 3 「見に」.',
            indonesianTranslation: 'Maukah besok pergi menonton film bersama?'
          },
          {
            id: 'n5_q15',
            mondaiNumber: 2,
            mondaiTitle: '問題２　★に 入る ものは どれですか。１・２・３・４から いちばん いい ものを ひとつ えらんで ください。',
            questionNumber: 15,
            questionText: 'これは　____　____　★　____　ケーキです。',
            options: ['母が', 'わたしのために', '作った', 'おいしい'],
            correctAnswerIndex: 2, // '作った' menempati urutan ke-3 (posisi ★)
            isStarQuestion: true,
            starSlots: ['母が', 'わたしのために', '作った', 'おいしい'],
            explanation: 'Urutan susunan kalimat yang benar: 「これは [母が] [わたしのために] ★[作った] [おいしい] ケーキです。」 Kata kerja bentuk lampau 作った memodifikasi frasa kata benda. Posisi ★ ditempati nomor 3 「作った」.',
            indonesianTranslation: 'Ini adalah kue lezat yang dibuatkan oleh ibu untuk saya.'
          },

          // Mondai 3: 短文読解 (Membaca Teks Pendek)
          {
            id: 'n5_q16',
            mondaiNumber: 3,
            mondaiTitle: '問題３　つぎの ぶんを よんで、しつもんに こたえて ください。こたえは １・２・３・４から いちばん いい ものを ひとつ えらんで ください。',
            questionNumber: 16,
            passageText: '【さくら図書館からのお知らせ】\nさくら図書館は 月曜日から 土曜日まで あいています。\nあいている 時間は 朝９時から 夕方５時までです。\n日曜日は 休みです。\n本は 一人 ３冊まで、２週間 借りることが できます。\nビデオは 図書館の なかで 見て ください。外へ 持って 行ってはいけません。',
            questionText: 'さくら図書館で しては いけない ことは どれですか。',
            options: [
              '土曜日の 午後２時に 本を 借りること',
              '本を ２冊 借りること',
              'ビデオを うちへ 持って 帰ること',
              '図書館の なかで ビデオを 見ること'
            ],
            correctAnswerIndex: 2,
            explanation: 'Dalam pengumuman tertulis: 「ビデオは 図書館の なかで 見て ください。外へ 持って 行ってはいけません。」 (Video silakan tonton di dalam perpustakaan. Tidak boleh dibawa keluar). Jadi membawa pulang video ke rumah adalah hal yang dilarang (nomor 3).',
            indonesianTranslation: 'Hal apakah yang tidak boleh dilakukan di Perpustakaan Sakura?'
          },

          // Mondai 4: 情報検索 (Mencari Informasi / Retrieval)
          {
            id: 'n5_q17',
            mondaiNumber: 4,
            mondaiTitle: '問題４　右の あんないを みて、しつもんに こたえて ください。',
            questionNumber: 17,
            passageText: '【日本語スピーチ大会】\n・日時：１０月１５日（日曜日）午後１時～午後４時\n・場所：国際センター ３階 ホール\n・参加費：無料（０円）\n・申込み（もうしこみ）：１０月１０日までに メールで 送って ください。\n※電話での 申込みは できません。定員（ていいん）は ５０人です。',
            questionText: 'スピーチ大会に 出たい 人は どうしなければ なりませんか。',
            options: [
              '１０月１５日に 国際センターへ 電話します。',
              '１０月１０日までに メールを 送ります。',
              'お金を 払ってから 申込みます。',
              '日曜日に 電話で 申込みます。'
            ],
            correctAnswerIndex: 1,
            explanation: 'Tertulis jelas di brosur: 「１０月１０日までに メールで 送って ください。※電話での 申込みは できません。」 Oleh karena itu, peserta harus mengirim email sebelum tanggal 10 Oktober (nomor 2).',
            indonesianTranslation: 'Apa yang harus dilakukan orang yang ingin ikut lomba pidato bahasa Jepang?'
          }
        ]
      },

      // SEKSI 3: 聴解 (MENDENGARKAN / LISTENING)
      {
        id: 'n5_sec_3',
        type: 'choukai',
        title: 'Mendengarkan (Choukai)',
        japaneseTitle: '聴解',
        timeLimitMinutes: 30,
        passingScore: 19,
        maxScore: 60,
        instructions: 'Dengarkan dialog dengan saksama. Tekan tombol "Putar Audio Soal" untuk memutar percakapan, lalu pilihlah jawaban yang paling tepat.',
        questions: [
          // Choukai Mondai 1: 課題理解 (Pemahaman Tugas / Action-oriented)
          {
            id: 'n5_q18',
            mondaiNumber: 1,
            mondaiTitle: '問題１　男の人と 女の人が はなしています。男の人は このあと まず なにを しますか。',
            questionNumber: 18,
            audioSituation: 'Situasi: Di dalam kantor, seorang wanita dan pria sedang mempersiapkan ruang rapat.',
            audioScript: '女の人：山田さん、もうすぐ 会議が はじまりますね。\n男の人：はい。わたしは なにを しましょうか。\n女の人：じゃ、まず テーブルの うえに この 資料を ならべて ください。\n男の人：わかりました。お茶も いれましょうか。\n女の人：お茶は 資料の あとで いいですよ。\n男の人：はい、わかりました。',
            questionText: '男の人は このあと まず なにを しますか。',
            options: [
              'お茶を いれます。',
              '資料を ならべます。',
              '会議を はじめます。',
              '部屋を そうじします。'
            ],
            correctAnswerIndex: 1,
            explanation: 'Wanita meminta: 「まず テーブルの うえに この 資料を ならべて ください」 (Pertama tolong susun dokumen ini di atas meja). Mengenai teh (お茶), wanita mengatakan: "setelah dokumen tidak apa-apa". Jadi yang dilakukan pria PERTAMA KALI (まず) adalah menyusun dokumen (資料を ならべます).',
            indonesianTranslation: 'Apa yang akan dilakukan pria pertama kali setelah ini?'
          },

          // Choukai Mondai 2: ポイント理解 (Poin Penting)
          {
            id: 'n5_q19',
            mondaiNumber: 2,
            mondaiTitle: '問題２　男の人と 女の人が でんわで はなしています。ふたりは なんじに どこで 会いますか。',
            questionNumber: 19,
            audioSituation: 'Situasi: Sepasang teman sedang berdiskusi melalui telepon untuk menentukan janji temu.',
            audioScript: '男の人：もしもし、あしたの 映画、何時に 会いましょうか。\n女の人：映画は ２時からですから、１時半に 駅の 改札口で どうですか。\n男の人：駅は 人が 多いですから、映画館の 前に しませんか。\n女の人：そうですね。じゃ、１時半に 映画館の 前で。\n男の人：はい、じゃ また あした！',
            questionText: 'ふたりは なんじに どこで 会いますか。',
            options: [
              '１時半に 駅の 改札口で',
              '１時半に 映画館の 前で',
              '２時に 映画館の 前で',
              '２時に 駅の 改札口で'
            ],
            correctAnswerIndex: 1,
            explanation: 'Pria mengusulkan bertemu di depan bioskop (映画館の前) karena stasiun ramai, dan wanita setuju: 「じゃ、１時半に 映画館の 前で」 (Kalau begitu, jam 1:30 di depan bioskop). Jadi jawaban nomor 2.',
            indonesianTranslation: 'Jam berapa dan di mana mereka berdua akan bertemu?'
          },

          // Choukai Mondai 3: 発話表現 (Ungkapan Respon Situasi)
          {
            id: 'n5_q20',
            mondaiNumber: 3,
            mondaiTitle: '問題３　えを 見ながら 聞いて ください。やじるし（矢印）の 人は なんと 言いますか。',
            questionNumber: 20,
            audioSituation: 'Situasi: Anda selesai bekerja di kantor dan hendak pulang lebih dulu meninggalkan rekan kerja.',
            audioScript: '質問：仕事を おえて、先に 帰ります。となりの 人に なんと 言いますか。',
            questionText: '先に うちへ 帰るとき、なんと 言いますか。',
            options: [
              'お大事に。',
              'お先に 失礼します。',
              'ごちそうさまでした。',
              'いってらっしゃい。'
            ],
            correctAnswerIndex: 1,
            explanation: 'Ungkapan baku saat pamit pulang kantor mendahului rekan kerja adalah 「お先に 失礼します」 (Saya permisi pulang lebih dulu). お大事に digunakan untuk orang sakit, ごちそうさまでした setelah makan.',
            indonesianTranslation: 'Saat pulang duluan dari kantor, apa yang diucapkan?'
          }
        ]
      }
    ]
  },

  // =========================================================================
  // 2. JLPT N4 — SIMULASI RESMI LENGKAP (Minna no Nihongo Bab 26–50 & Kanji N4)
  // =========================================================================
  {
    id: 'JLPT_N4',
    title: 'JLPT N4 · Simulasi Latihan',
    level: 'N4',
    subtitle: 'Simulasi Latihan Tingkat Dasar Lanjutan (Bukan Soal Resmi JLPT)',
    description: 'Simulasi latihan internal ZENORA tingkat N4: mencakup kanji gabungan N4, tata bahasa kondisional/pasif/kausatif, soal bintang ★, serta choukai percakapan kerja dan sosial.',
    totalTimeMinutes: 115,
    totalQuestions: 10,
    maxScore: 180,
    passingScore: 90,
    badgeColor: '#3B82F6',
    sections: [
      {
        id: 'n4_sec_1',
        type: 'gengo_chishiki',
        title: 'Huruf & Kosakata',
        japaneseTitle: '言語知識（文字・語彙）',
        timeLimitMinutes: 25,
        passingScore: 19,
        maxScore: 60,
        instructions: 'Pilihlah satu jawaban yang paling tepat untuk menguji penguasaan kanji dan kosakata level N4.',
        questions: [
          {
            id: 'n4_q1',
            mondaiNumber: 1,
            mondaiTitle: '問題１　___の ことばは ひらがなで どう かきますか。',
            questionNumber: 1,
            questionText: '新しい 工場を <u>案内</u>して もらいました。',
            options: ['あんない', 'うんてん', 'れんらく', 'せつめい'],
            correctAnswerIndex: 0,
            explanation: '「案内」 dibaca 「あんない」 (memandu/menunjukkan jalan). 運転 = うんてん (menyetir), 連絡 = れんらく (menghubungi), 説明 = せつめい (menjelaskan).',
            indonesianTranslation: 'Saya dipandu melihat-lihat pabrik yang baru.'
          },
          {
            id: 'n4_q2',
            mondaiNumber: 1,
            mondaiTitle: '問題１　___の ことばは ひらがなで どう かきますか。',
            questionNumber: 2,
            questionText: '旅行の <u>準備</u>は もう 終わりましたか。',
            options: ['じゅんび', 'よてい', 'やくそく', 'けいかく'],
            correctAnswerIndex: 0,
            explanation: '「準備」 dibaca 「じゅんび」 (persiapan). 予定 = よてい (jadwal/rencana), 約束 = やくそく (janji), 計画 = けいかく (rencana).',
            indonesianTranslation: 'Apakah persiapan jalan-jalannya sudah selesai?'
          },
          {
            id: 'n4_q3',
            mondaiNumber: 2,
            mondaiTitle: '問題２　___の ことばは どう かきますか。',
            questionNumber: 3,
            questionText: 'パスポートを <u>なくして</u> しまいました。',
            options: ['落して', '忘して', '無くして', '取して'],
            correctAnswerIndex: 2,
            explanation: '「なくして」 (kehilangan) berasal dari kata kerja 無くします (なくします).',
            indonesianTranslation: 'Saya telah kehilangan paspor saya.'
          },
          {
            id: 'n4_q4',
            mondaiNumber: 3,
            mondaiTitle: '問題３　（　）に なにを 入れますか。',
            questionNumber: 4,
            questionText: 'エレベーターが （　）して 動かないので、階段を 使いました。',
            options: ['故障', '邪魔', '複雑', '急行'],
            correctAnswerIndex: 0,
            explanation: 'Konteks: "Lift tidak bergerak karena...", kata yang tepat adalah 故障 (こしょう = rusak/mogok).',
            indonesianTranslation: 'Karena lift rusak dan tidak bergerak, saya menggunakan tangga.'
          }
        ]
      },
      {
        id: 'n4_sec_2',
        type: 'bunpou_dokkai',
        title: 'Tata Bahasa & Membaca',
        japaneseTitle: '言語知識（文法）・読解',
        timeLimitMinutes: 55,
        passingScore: 19,
        maxScore: 60,
        instructions: 'Ujilah pemahaman tata bahasa N4 (kalimat majemuk, bentuk sopan keigo, pengandaian) dan kemampuan menganalisis wacana bacaan.',
        questions: [
          {
            id: 'n4_q5',
            mondaiNumber: 1,
            mondaiTitle: '問題１　（　）に なにを 入れますか。',
            questionNumber: 5,
            questionText: '熱が ありますから、お風呂に （　）ほうが いいですよ。',
            options: ['入らない', '入った', '入る', '入って'],
            correctAnswerIndex: 0,
            explanation: 'Pola saran negatif: 「~ない ほうが いいです」 (sebaiknya jangan ~). Karena demam, sebaiknya jangan masuk berendam air panas: 入らない ほうが いいです.',
            indonesianTranslation: 'Karena Anda sedang demam, sebaiknya jangan berendam di bak mandi.'
          },
          {
            id: 'n4_q6',
            mondaiNumber: 2,
            mondaiTitle: '問題２　★に 入る ものは どれですか。',
            questionNumber: 6,
            questionText: '日本へ　____　____　★　____　つもりです。',
            options: ['富士山に', '来たら', '登る', 'ぜひ'],
            correctAnswerIndex: 0, // '富士山に' berada di posisi ★
            isStarQuestion: true,
            starSlots: ['来たら', 'ぜひ', '富士山に', '登る'],
            explanation: 'Susunan kalimat yang tepat: 「日本へ [来たら] [ぜひ] ★[富士山に] [登る] つもりです。」 (Jika datang ke Jepang, saya berniat untuk mendaki Gunung Fuji). Bagian yang menempati tanda ★ adalah nomor 1 「富士山に」.',
            indonesianTranslation: 'Jika datang ke Jepang, saya berniat untuk mendaki Gunung Fuji.'
          },
          {
            id: 'n4_q7',
            mondaiNumber: 3,
            mondaiTitle: '問題３　つぎの ぶんを よんで、しつもんに こたえて ください。',
            questionNumber: 7,
            passageText: '【宅配便（たくはいびん）の 不在連絡票（ふざいれんらくひょう）】\nお客様へ：\n本日、お荷物を お届けに 参りましたが、ご不在でしたので 持ち帰りました。\nお荷物の 再配達（さいはいたつ）を ご希望の 方は、下記の いずれかの 方法で ご連絡ください。\n１．インターネット受付：２４時間いつでも お申込みいただけます。\n２．電話自動受付：本日中の 配達希望は 午後６時までに おかけください。\n※保管期限（ほかんきげん）：１１月２０日まで。期限を 過ぎますと 荷物は 送り主へ 戻送されます。',
            questionText: '不在票を もらった 人について、正しい ものは どれですか。',
            options: [
              '荷物は いつでも 電話で その日のうちに 届けてもらえる。',
              '１１月２０日を 過ぎても 荷物は 宅配会社で ずっと 預かってくれる。',
              'インターネットなら 夜でも 再配達の 申込みが できる。',
              '再配達を たのむには お金を 払わなければ ならない。'
            ],
            correctAnswerIndex: 2,
            explanation: 'Poin nomor 1 pada surat pemberitahuan: 「インターネット受付：２４時間いつでも お申込みいただけます」 (Penerimaan internet: dapat mendaftar 24 jam kapan saja). Jadi opsi 3 benar.',
            indonesianTranslation: 'Manakah pernyataan yang benar mengenai orang yang menerima surat pemberitahuan pengiriman paket?'
          }
        ]
      },
      {
        id: 'n4_sec_3',
        type: 'choukai',
        title: 'Mendengarkan (Choukai)',
        japaneseTitle: '聴解',
        timeLimitMinutes: 35,
        passingScore: 19,
        maxScore: 60,
        instructions: 'Dengarkan dialog situasi kerja atau kehidupan di Jepang secara teliti, kemudian tentukan kesimpulan yang benar.',
        questions: [
          {
            id: 'n4_q8',
            mondaiNumber: 1,
            mondaiTitle: '問題１　会社で 男の人と 女の人が はなしています。男の人は 何を しなければ なりませんか。',
            questionNumber: 8,
            audioSituation: 'Situasi: Percakapan kerja di kantor antara atasan wanita dan staf pria.',
            audioScript: '女の人：佐藤さん、明日の プレゼンテーションの 準備は できましたか。\n男の人：はい、プロジェクターの 確認は 終わりました。\n女の人：参加者の 人数が ３人 増えたので、資料を あと３部 コピーして おいて もらえますか。\n男の人：かしこまりました。すぐ コピーして 会議室に 運んでおきます。\n女の人：ありがとう。よろしくね。',
            questionText: '男の人は このあと 何を しますか。',
            options: [
              'プロジェクターを 修理します。',
              '参加者に 電話します。',
              '資料を ３部 コピーします。',
              'プレゼンテーションを はじめます。'
            ],
            correctAnswerIndex: 2,
            explanation: 'Atasan meminta: 「資料を あと３部 コピーして おいて もらえますか」 (Bisa tolong fotokopi dokumen 3 rangkap lagi?), dan pria menjawab: 「かしこまりました。すぐ コピーして...」. Jadi pria akan memfotokopi dokumen sebanyak 3 rangkap.',
            indonesianTranslation: 'Apa yang akan dilakukan pria setelah ini?'
          },
          {
            id: 'n4_q9',
            mondaiNumber: 2,
            mondaiTitle: '問題２　駅で 女の人と 駅員が はなしています。女の人は どの 電車に 乗りますか。',
            questionNumber: 9,
            audioSituation: 'Situasi: Penumpang wanita bertanya kepada petugas stasiun mengenai kereta menuju Tokyo.',
            audioScript: '女の人：すみません、東京へ 行く 電車は 何番線ですか。\n駅員：東京行きですね。次の 急行は １０時１５分に ３番線から 出ます。普通電車は ４番線ですが、時間が かかりますよ。\n女の人：急いでいるので、早い方に します。ありがとうございます。',
            questionText: '女の人は 何番線の 電車に 乗りますか。',
            options: [
              '１番線の 電車',
              '２番線の 電車',
              '３番線の 電車',
              '４番線の 電車'
            ],
            correctAnswerIndex: 2,
            explanation: 'Wanita tersebut terburu-buru (急いでいる) sehingga memilih kereta cepat/ekspres (急行) yang berangkat dari peron 3 (３番線).',
            indonesianTranslation: 'Kereta di peron nomor berapa yang akan dinaiki wanita tersebut?'
          },
          {
            id: 'n4_q10',
            mondaiNumber: 3,
            mondaiTitle: '問題３　工場で リーダーが 注意しています。これから 何を しなければ なりませんか。',
            questionNumber: 10,
            audioSituation: 'Situasi: Briefing keselamatan di pabrik sebelum memulai pekerjaan.',
            audioScript: 'リーダー：みなさん、おはようございます。機械を 動かす 前に、必ず 安全メガネと 手袋を つけてください。それから、作業が 終わったら 電源を 切るのを 忘れないでください。',
            questionText: '機械を 動かす 前に 何を しますか。',
            options: [
              '機械の 電源を 切る',
              '安全メガネと 手袋を つける',
              'リーダーに 電話を かける',
              '作業を 終わらせる'
            ],
            correctAnswerIndex: 1,
            explanation: 'Instruksi pemimpin: 「機械を動かす前に、必ず安全メガネと手袋をつけてください」 (Sebelum menyalakan mesin, pastikan memakai kacamata pelindung dan sarung tangan).',
            indonesianTranslation: 'Apa yang harus dilakukan sebelum menyalakan mesin?'
          }
        ]
      }
    ]
  },

  // =========================================================================
  // 3. JFT-BASIC A2 — STANDAR CBT JAPAN FOUNDATION (Tokutei Ginou / SSW)
  // =========================================================================
  {
    id: 'JFT_BASIC_A2',
    title: 'JFT-Basic · Simulasi CBT Latihan',
    level: 'A2 (Target)',
    subtitle: 'Simulasi Latihan Komunikasi Sehari-hari (Bukan Ujian Resmi Japan Foundation)',
    description: 'Simulasi CBT 4 domain JFT-Basic (Script & Vocabulary, Conversation & Expression, Listening Comprehension, Reading Comprehension) dengan acuan target kemampuan A2.',
    totalTimeMinutes: 60,
    totalQuestions: 10,
    maxScore: 250,
    passingScore: 200,
    badgeColor: '#3978D6',
    sections: [
      {
        id: 'jft_sec_1',
        type: 'jft_moji_goi',
        title: 'Huruf & Kosakata',
        japaneseTitle: 'セクション１：文字と語彙',
        timeLimitMinutes: 15,
        passingScore: 50,
        maxScore: 65,
        instructions: 'Pilihlah makna kata, penggunaan kanji praktis, atau rambu publik yang tepat.',
        questions: [
          {
            id: 'jft_q1',
            mondaiNumber: 1,
            mondaiTitle: '１．看板（かんばん）や 表示（ひょうじ）の 意味として 最も 適切な ものを えらんで ください。',
            questionNumber: 1,
            questionText: '工場の ドアに 「関係者以外 <u>立入禁止</u>」と 書いて あります。どういう 意味ですか。',
            options: [
              'だれでも 入ることが できます。',
              'ここで 働いている 人以外は 入ってはいけません。',
              '入るときに お金を 払わなければ なりません。',
              '靴を ぬいで 入って ください。'
            ],
            correctAnswerIndex: 1,
            explanation: '「立入禁止」(たちいりきんし) berarti dilarang masuk. 「関係者以外」(かんけいしゃいがい) berarti selain pihak yang berkepentingan.',
            indonesianTranslation: 'Di pintu pabrik tertulis: "Dilarang Masuk Selain yang Berkepentingan". Apakah artinya?'
          },
          {
            id: 'jft_q2',
            mondaiNumber: 1,
            mondaiTitle: '２．（　）に 入る いちばん いい 言葉を えらんで ください。',
            questionNumber: 2,
            questionText: '仕事が 終わったら、必ず 機械の スイッチを （　）て ください。',
            options: ['きっ', 'けし', 'きり', 'とめ'],
            correctAnswerIndex: 0,
            explanation: 'Mematikan saklar mesin dinyatakan dengan 「スイッチを 切る」(きって ください).',
            indonesianTranslation: 'Jika pekerjaan selesai, pastikan untuk mematikan saklar mesin.'
          },
          {
            id: 'jft_q6',
            mondaiNumber: 1,
            mondaiTitle: '３．___の ことばは ひらがなで どう かきますか。',
            questionNumber: 3,
            questionText: '作業中は 必ず <u>安全靴</u>を はいて ください。',
            options: ['あんぜんぐつ', 'あんしんぐつ', 'あんぜんくつ', 'あんぜんか'],
            correctAnswerIndex: 0,
            explanation: '「安全靴」 dibaca 「あんぜんぐつ」 (sepatu safety kerja). Terjadi rendaku pada 靴 (くつ → ぐつ).',
            indonesianTranslation: 'Selama bekerja, pastikan memakai sepatu keselamatan.'
          }
        ]
      },
      {
        id: 'jft_sec_2',
        type: 'jft_kaiwa',
        title: 'Percakapan & Ungkapan',
        japaneseTitle: 'セクション２：会話と表現',
        timeLimitMinutes: 15,
        passingScore: 50,
        maxScore: 65,
        instructions: 'Pilihlah respons percakapan yang tepat sesuai etika sosial dan lingkungan kerja Jepang.',
        questions: [
          {
            id: 'jft_q3',
            mondaiNumber: 2,
            mondaiTitle: '会話の （　）に 入る 最も 適切な 返事を えらんで ください。',
            questionNumber: 4,
            questionText: '同僚（どうりょう）：「重そうですね。手伝いましょうか。」\nあなた：「（　）」',
            options: [
              'いいえ、けっこうです。すみません。',
              'ありがとうございます。じゃ、これをお願いします。',
              'どういたしまして。こちらこそ。',
              'おつかれさまでした。また明日。'
            ],
            correctAnswerIndex: 1,
            explanation: 'Saat rekan menawarkan bantuan dengan ramah, respons alami yang sopan adalah berterima kasih lalu menerima bantuan.',
            indonesianTranslation: 'Rekan: "Kelihatannya berat, mau saya bantu?" Anda: "..."'
          },
          {
            id: 'jft_q7',
            mondaiNumber: 2,
            mondaiTitle: '会話の （　）に 入る 最も 適切な 返事を えらんで ください。',
            questionNumber: 5,
            questionText: '病院で 受付（うけつけ）の 人に 保険証を 見せます。何と言いますか。',
            options: [
              'お大事に どうぞ。',
              'お願いします。これ、保険証です。',
              'ごちそうさまでした。',
              'いってきます。'
            ],
            correctAnswerIndex: 1,
            explanation: 'Saat menyerahkan kartu asuransi kesehatan (保険証) di resepsionis klinik, ucapkan 「お願いします。これ、保険証です。」.',
            indonesianTranslation: 'Anda menunjukkan kartu asuransi ke resepsionis rumah sakit. Apa yang Anda katakan?'
          },
          {
            id: 'jft_q8',
            mondaiNumber: 2,
            mondaiTitle: '会話の （　）に 入る 最も 適切な 返事を えらんで ください。',
            questionNumber: 6,
            questionText: '先輩（せんぱい）：「あ、その 箱、そっちに 置かないで ください。」\nあなた：「（　）」',
            options: [
              'すみません。どこに 置けば いいですか。',
              'はい、どういたしまして。',
              'お先に 失礼します。',
              'いただきます。'
            ],
            correctAnswerIndex: 0,
            explanation: 'Ketika diingatkan untuk tidak menaruh barang di suatu tempat, minta maaf dan tanyakan lokasi yang benar.',
            indonesianTranslation: 'Senior: "Ah, kotak itu tolong jangan ditaruh di sebelah sana." Anda: "..."'
          }
        ]
      },
      {
        id: 'jft_sec_3',
        type: 'jft_choukai',
        title: 'Mendengarkan (Choukai)',
        japaneseTitle: 'セクション３：聴解',
        timeLimitMinutes: 15,
        passingScore: 50,
        maxScore: 60,
        instructions: 'Dengarkan pengumuman atau instruksi praktis untuk menyelesaikan tugas.',
        questions: [
          {
            id: 'jft_q4',
            mondaiNumber: 3,
            mondaiTitle: 'スーパーの 店内放送（ほうそう）を 聞いて、しつもんに こたえて ください。',
            questionNumber: 7,
            audioSituation: 'Situasi: Pengumuman diskon spesial jam malam di supermarket Jepang.',
            audioScript: 'アナウンス：本日は ご来店いただき 誠に ありがとうございます。ただいまより １階 鮮魚コーナーにおきまして、本日仕入れの お刺身・お魚全品を、表示価格より 半額の タイムセールを 行います。どうぞ お立ち寄りくださいませ。',
            questionText: 'いまから 何が 半額に なりますか。',
            options: [
              '２階の 洋服',
              'お刺身・お魚',
              '野菜と くだもの',
              'お弁当と お惣菜'
            ],
            correctAnswerIndex: 1,
            explanation: 'Penyiar mengumumkan diskon setengah harga (半額) untuk 「お刺身・お魚全品」.',
            indonesianTranslation: 'Mulai sekarang, barang apakah yang didiskon setengah harga?'
          },
          {
            id: 'jft_q9',
            mondaiNumber: 3,
            mondaiTitle: '駅の アナウンスを 聞いて、しつもんに こたえて ください。',
            questionNumber: 8,
            audioSituation: 'Situasi: Pengumuman peron kereta di stasiun.',
            audioScript: '駅員：まもなく ２番線に 東京行きの 急行が まいります。黄色い線の 内側まで お下がりください。なお、この電車は 新宿には 止まりませんので ご注意ください。',
            questionText: 'この 電車は どこに 止まりませんか。',
            options: ['東京', '新宿', '２番線', '黄色い線'],
            correctAnswerIndex: 1,
            explanation: 'Petugas stasiun menginformasikan: 「この電車は 新宿には 止まりません」 (Kereta ini tidak berhenti di Shinjuku).',
            indonesianTranslation: 'Di stasiun manakah kereta ini tidak berhenti?'
          }
        ]
      },
      {
        id: 'jft_sec_4',
        type: 'jft_dokkai',
        title: 'Membaca (Dokkai Praktis)',
        japaneseTitle: 'セクション４：読解',
        timeLimitMinutes: 15,
        passingScore: 50,
        maxScore: 60,
        instructions: 'Bacalah informasi praktis (aturan buang sampah, jadwal kerja, pesan grup) dan jawab pertanyaannya.',
        questions: [
          {
            id: 'jft_q5',
            mondaiNumber: 4,
            mondaiTitle: 'アパートの ゴミ出しカレンダーを 読んで、しつもんに こたえて ください。',
            questionNumber: 9,
            passageText: '【アパートの ゴミ収集（しゅうしゅう）日】\n・もえるゴミ（生ゴミ・紙など）：火曜日・金曜日\n・もえないゴミ（ビン・カン・ペットボトル）：水曜日\n・プラスチック製容器：木曜日\n※ゴミは 朝８時までに 決められた ゴミステーションへ 出して ください。前日の 夜に 出してはいけません。',
            questionText: 'ジュースの カンを 捨てたいです。いつ 出しますか。',
            options: [
              '火曜日の 朝８時まで',
              '水曜日の 朝８時まで',
              '木曜日の 夜',
              '金曜日の 朝８時まで'
            ],
            correctAnswerIndex: 1,
            explanation: 'Kaleng (カン) termasuk もえないゴミ yang jadwal pembuangannya hari Rabu (水曜日) sebelum jam 8 pagi.',
            indonesianTranslation: 'Saya ingin membuang kaleng jus. Kapan kaleng tersebut harus dikeluarkan?'
          },
          {
            id: 'jft_q10',
            mondaiNumber: 4,
            mondaiTitle: '職場の メモを 読んで、しつもんに こたえて ください。',
            questionNumber: 10,
            passageText: '【休憩室（きゅうけいしつ）の 利用ルール】\n・冷蔵庫（れいぞうこ）に 食べ物を 入れるときは、必ず 名前を 書いて ください。\n・金曜日の 夕方５時に 冷蔵庫の 中を 掃除します。名前が ない ものは 捨てます。',
            questionText: '冷蔵庫を 使うとき、何に 気をつけなければ なりませんか。',
            options: [
              '食べ物に 名前を 書くこと',
              '金曜日の 朝に 掃除すること',
              '食べ物を 入れては いけないこと',
              '夕方５時までに 帰ること'
            ],
            correctAnswerIndex: 0,
            explanation: 'Memo mewajibkan menulis nama pada makanan (必ず 名前を 書いて ください) sebelum dimasukkan ke kulkas.',
            indonesianTranslation: 'Saat menggunakan kulkas ruang istirahat, hal apa yang harus diperhatikan?'
          }
        ]
      }
    ]
  },

  // =========================================================================
  // 4. JLPT N3 — SIMULASI LATIHAN MENENGAH
  // =========================================================================
  {
    id: 'JLPT_N3',
    title: 'JLPT N3 · Simulasi Latihan Menengah',
    level: 'N3',
    subtitle: 'Simulasi Latihan Tingkat Menengah (Bukan Soal Resmi JLPT)',
    description: 'Paket simulasi latihan internal ZENORA untuk menguji penguasaan Kanji, Kosakata, Tata Bahasa, Bacaan, dan Mendengarkan tingkat N3.',
    totalTimeMinutes: 45,
    totalQuestions: 9,
    maxScore: 180,
    passingScore: 95,
    badgeColor: '#38A6C8',
    sections: [
      {
        id: 'n3_sec_1',
        type: 'gengo_chishiki',
        title: 'Huruf & Kosakata N3',
        japaneseTitle: '言語知識（文字・語彙）',
        timeLimitMinutes: 15,
        passingScore: 19,
        maxScore: 60,
        instructions: 'Pilihlah satu jawaban yang paling tepat untuk setiap nomor pertanyaan.',
        questions: [
          {
            id: 'n3_q1',
            mondaiNumber: 1,
            mondaiTitle: '問題１　___の ことばの 読み方として 最もよいものを １・２・３・４から 一つ えらびなさい。',
            questionNumber: 1,
            questionText: '新しい システムを <u>導入</u>する ことに なった。',
            options: ['どうにゅう', 'とうにゅう', 'どうりゅう', 'とうりゅう'],
            correctAnswerIndex: 0,
            explanation: '「導入」 dibaca 「どうにゅう」 yang berarti pengenalan/adopsi sistem baru.',
            indonesianTranslation: 'Diputuskan untuk mengadopsi sistem baru.'
          },
          {
            id: 'n3_q2',
            mondaiNumber: 2,
            mondaiTitle: '問題２　（　）に 入れるのに 最もよいものを １・２・３・４から 一つ えらびなさい。',
            questionNumber: 2,
            questionText: 'この 仕事は 体力（　）、集中力も 必要だ。',
            options: ['だけでなく', 'ばかりか', 'にとって', 'について'],
            correctAnswerIndex: 0,
            explanation: '「〜だけでなく〜も」 berarti "tidak hanya ~, tetapi juga ~".',
            indonesianTranslation: 'Pekerjaan ini tidak hanya membutuhkan stamina, tetapi juga konsentrasi.'
          },
          {
            id: 'n3_q6',
            mondaiNumber: 1,
            mondaiTitle: '問題１　___の ことばの 読み方として 最もよいものを えらびなさい。',
            questionNumber: 3,
            questionText: '実験の <u>結果</u>を レポートに まとめた。',
            options: ['けっか', 'けつか', 'けっが', 'げっか'],
            correctAnswerIndex: 0,
            explanation: '「結果」 dibaca 「けっか」 (hasil).',
            indonesianTranslation: 'Saya merangkum hasil eksperimen ke dalam laporan.'
          },
          {
            id: 'n3_q7',
            mondaiNumber: 2,
            mondaiTitle: '問題２　___の ことばの 意味に 最も 近いものを えらびなさい。',
            questionNumber: 4,
            questionText: '昨日の 試合は <u>惜しくも</u> 負けてしまった。',
            options: ['あと少しで', 'かならず', 'すぐに', 'まったく'],
            correctAnswerIndex: 0,
            explanation: '「惜しくも」(おしくも) berarti "sayang sekali / hampir saja (nyaris menang)". Padanan terdekat adalah 「あと少しで」.',
            indonesianTranslation: 'Pertandingan kemarin sayang sekali berakhir dengan kekalahan tipis.'
          }
        ]
      },
      {
        id: 'n3_sec_2',
        type: 'bunpou_dokkai',
        title: 'Tata Bahasa & Bacaan N3',
        japaneseTitle: '言語知識（文法）・読解',
        timeLimitMinutes: 15,
        passingScore: 19,
        maxScore: 60,
        instructions: 'Baca teks atau kalimat dengan cermat dan pilih jawaban terbaik.',
        questions: [
          {
            id: 'n3_q3',
            mondaiNumber: 3,
            mondaiTitle: '問題３　つぎの 文の （　）に 入れるのに 最もよいものを えらびなさい。',
            questionNumber: 5,
            questionText: '雨が 降り（　）だから、傘を 持って 行った ほうが いい。',
            options: ['そう', 'よう', 'らしい', 'みたい'],
            correctAnswerIndex: 0,
            explanation: 'Bentuk Vます + そうだ menyatakan perkiraan visual ("kelihatannya akan turun hujan").',
            indonesianTranslation: 'Kelihatannya akan turun hujan, jadi sebaiknya membawa payung.'
          },
          {
            id: 'n3_q8',
            mondaiNumber: 3,
            mondaiTitle: '問題３　★に 入る ものは どれですか。',
            questionNumber: 6,
            questionText: '日本の　____　____　★　____　なりました。',
            options: ['わかるように', '少し', '文化が', 'ずつ'],
            correctAnswerIndex: 0,
            isStarQuestion: true,
            starSlots: ['文化が', '少し', 'ずつ', 'わかるように'],
            explanation: 'Susunan tepat: 「日本の [文化が] [少し] ★[ずつ] [わかるように] なりました。」 — posisi ★ adalah 「ずつ」 (opsinya sesuaikan urutan: 文化が 少し ずつ わかるように).',
            indonesianTranslation: 'Saya perlahan-lahan mulai memahami budaya Jepang.'
          },
          {
            id: 'n3_q4',
            mondaiNumber: 4,
            mondaiTitle: '問題４　つぎの 文章を 読んで、質問に 答えなさい。',
            questionNumber: 7,
            passageText: '最近、日本の 会社では 在宅勤務（ざいたくきんむ）を 取り入れる ところが 増えている。通勤時間が なくなる 一方で、同僚との コミュニケーションが 減るという 課題も ある。',
            questionText: '在宅勤務の 課題として 挙げられているのは 何か。',
            options: [
              '通勤時間が 長くなること',
              '同僚との やり取りが 減ること',
              '会社の 数が 減っていること',
              '仕事量が 増えすぎること'
            ],
            correctAnswerIndex: 1,
            explanation: 'Teks menyebutkan masalah (課題) kerja jarak jauh adalah berkurangnya komunikasi dengan rekan kerja.',
            indonesianTranslation: 'Apa tantangan kerja dari rumah yang disebutkan dalam teks?'
          }
        ]
      },
      {
        id: 'n3_sec_3',
        type: 'choukai',
        title: 'Mendengarkan (Choukai) N3',
        japaneseTitle: '聴解',
        timeLimitMinutes: 15,
        passingScore: 19,
        maxScore: 60,
        instructions: 'Putar audio dan pilih jawaban yang sesuai.',
        questions: [
          {
            id: 'n3_q5',
            mondaiNumber: 5,
            mondaiTitle: '問題５　音声を 聞いて、正しい 答えを えらびなさい。',
            questionNumber: 8,
            questionText: '男の 人は このあと まず 何を しますか。',
            audioScript: '女：すみません、会議室の 資料、もう コピーしましたか。\n男：あ、まだです。今すぐ コピーして 机に 並べて おきます。\n女：お願いします。プロジェクターは 私が 準備しますから。',
            options: [
              'プロジェクターを 準備する',
              '資料を コピーする',
              '会議を 始める',
              '机を 片づける'
            ],
            correctAnswerIndex: 1,
            explanation: 'Pria mengatakan 「今すぐコピーして机に並べておきます」.',
            indonesianTranslation: 'Apa yang akan dilakukan pria itu terlebih dahulu setelah ini?'
          },
          {
            id: 'n3_q9',
            mondaiNumber: 5,
            mondaiTitle: '問題５　音声を 聞いて、正しい 答えを えらびなさい。',
            questionNumber: 9,
            questionText: '女の 人は なぜ 約束の 時間に 遅れますか。',
            audioScript: '女：もしもし、ごめんなさい。今 駅なんだけど、事故で 電車が 止まっているんです。３０分ぐらい 遅れそうです。\n男：わかりました。じゃ、先に カフェに 入って 待っていますね。',
            options: [
              '寝坊したから',
              '電車の 事故が あったから',
              '道に 迷ったから',
              'カフェを 探しているから'
            ],
            correctAnswerIndex: 1,
            explanation: 'Wanita menjelaskan bahwa kereta berhenti karena kecelakaan (事故で電車が止まっている).',
            indonesianTranslation: 'Mengapa wanita itu terlambat datang sesuai janji?'
          }
        ]
      }
    ]
  },

  // =========================================================================
  // 5. JLPT N2 — SIMULASI LATIHAN MENENGAH LANJUT
  // =========================================================================
  {
    id: 'JLPT_N2',
    title: 'JLPT N2 · Simulasi Latihan Lanjut',
    level: 'N2',
    subtitle: 'Simulasi Latihan Tingkat N2 (Bukan Soal Resmi JLPT)',
    description: 'Paket simulasi latihan internal ZENORA untuk Kanji formal, kosakata bisnis, tata bahasa, bacaan artikel, dan Choukai tingkat N2.',
    totalTimeMinutes: 30,
    totalQuestions: 6,
    maxScore: 180,
    passingScore: 90,
    badgeColor: '#299B78',
    sections: [
      {
        id: 'n2_sec_1',
        type: 'gengo_chishiki',
        title: 'Huruf, Kosakata & Tata Bahasa N2',
        japaneseTitle: '言語知識（文字・語彙・文法）',
        timeLimitMinutes: 15,
        passingScore: 19,
        maxScore: 120,
        instructions: 'Pilihlah jawaban yang paling sesuai untuk konteks formal tingkat N2.',
        questions: [
          {
            id: 'n2_q1',
            mondaiNumber: 1,
            mondaiTitle: '問題１　___の ことばの 読み方として 最もよいものを えらびなさい。',
            questionNumber: 1,
            questionText: '計画の <u>実施</u>に あたり、安全確認を 徹底する。',
            options: ['じっし', 'じつし', 'しっし', 'じっせい'],
            correctAnswerIndex: 0,
            explanation: '「実施」 dibaca 「じっし」 yang berarti pelaksanaan / implementasi.',
            indonesianTranslation: 'Dalam melaksanakan rencana, konfirmasi keselamatan dilakukan secara menyeluruh.'
          },
          {
            id: 'n2_q2',
            mondaiNumber: 2,
            mondaiTitle: '問題２　（　）に 入れるのに 最もよいものを えらびなさい。',
            questionNumber: 2,
            questionText: '天候の 悪化に（　）、本日の イベントは 中止と なりました。',
            options: ['伴い', '対して', 'おいて', 'よって'],
            correctAnswerIndex: 0,
            explanation: '「〜に伴い（ともない）」 berarti "seiring dengan / menyusul terjadinya perubahan kondisi".',
            indonesianTranslation: 'Seiring memburuknya cuaca, acara hari ini dibatalkan.'
          }
        ]
      },
      {
        id: 'n2_sec_2',
        type: 'choukai',
        title: 'Bacaan & Choukai N2',
        japaneseTitle: '読解・聴解',
        timeLimitMinutes: 15,
        passingScore: 19,
        maxScore: 60,
        instructions: 'Jawab pertanyaan bacaan dan audio berikut.',
        questions: [
          {
            id: 'n2_q3',
            mondaiNumber: 3,
            mondaiTitle: '問題３　文章を 読んで 答えなさい。',
            questionNumber: 3,
            passageText: '効率を 求める あまり、丁寧さを 失ってしまっては 本末転倒である。',
            questionText: '筆者が 最も 言いたいことは 何か。',
            options: [
              '効率だけを 優先して 丁寧さを 欠くべきではない',
              '丁寧さよりも スピードが 最重要だ',
              '効率を 上げる 必要は 全くない',
              '本末転倒は 避けられない'
            ],
            correctAnswerIndex: 0,
            explanation: '「〜あまり」 menyatakan akibat berlebihan: terlalu mengejar efisiensi hingga kehilangan ketelitian adalah hal yang terbalik (本末転倒).',
            indonesianTranslation: 'Apa poin utama yang ingin disampaikan penulis?'
          },
          {
            id: 'n2_q4',
            mondaiNumber: 4,
            mondaiTitle: '問題４　音声を 聞いて 答えなさい。',
            questionNumber: 4,
            questionText: '部長は 提出期限に ついて 何と 言っていますか。',
            audioScript: '部長：来週の 企画書ですが、水曜日の 午後３時までに メールで 送ってください。遅れそうな 場合は 必ず 事前に 連絡を ください。',
            options: [
              '水曜日 午後３時までに メールで 提出する',
              '木曜日までに 紙で 提出する',
              '遅れても 連絡は 不要である',
              '来月の 会議で 直接 渡す'
            ],
            correctAnswerIndex: 0,
            explanation: 'Kepala bagian meminta proposal dikirim via email paling lambat Rabu pukul 15.00.',
            indonesianTranslation: 'Apa yang dikatakan kepala bagian mengenai tenggat waktu pengumpulan?'
          },
          {
            id: 'n2_q5',
            mondaiNumber: 5,
            mondaiTitle: '問題５　次の 文の（　）に 入れるのに 最もよいものを えらびなさい。',
            questionNumber: 5,
            questionText: '今回の 失敗を（　）、チーム全体の 連携を 見直す ことに した。',
            options: ['きっかけに', '限りに', '問わず', 'よそに'],
            correctAnswerIndex: 0,
            explanation: '「〜をきっかけに」 berarti "menjadikan ~ sebagai momentum/titik awal untuk melakukan perubahan".',
            indonesianTranslation: 'Menjadikan kegagalan kali ini sebagai titik tolak, kami memutuskan untuk meninjau ulang kerja sama seluruh tim.'
          },
          {
            id: 'n2_q6',
            mondaiNumber: 6,
            mondaiTitle: '問題６　文章を 読んで 質問に 答えなさい。',
            questionNumber: 6,
            passageText: '新しい システムの 導入には 一時的な 負担が 伴うが、長期的には 業務時間の 大幅な 削減が 期待できる。',
            questionText: '新しい システムに ついて 正しい ものは どれか。',
            options: [
              '短期的には 負担があるが、長期的には 業務時間削減に つながる',
              '導入直後から 何の 負担も 発生しない',
              '長期的には 業務時間が 増えてしまう',
              '導入を 中止すべきだと 述べている'
            ],
            correctAnswerIndex: 0,
            explanation: 'Teks menyatakan adanya beban sementara (一時的な負担), namun secara jangka panjang diharapkan mengurangi jam kerja secara signifikan.',
            indonesianTranslation: 'Manakah pernyataan yang benar mengenai sistem baru tersebut?'
          }
        ]
      }
    ]
  },

  // =========================================================================
  // 6. JLPT N1 — SIMULASI LATIHAN MAHIR
  // =========================================================================
  {
    id: 'JLPT_N1',
    title: 'JLPT N1 · Simulasi Latihan Mahir',
    level: 'N1',
    subtitle: 'Simulasi Latihan Tingkat N1 (Bukan Soal Resmi JLPT)',
    description: 'Paket simulasi latihan internal ZENORA untuk Kanji tingkat lanjut, tata bahasa akademis/editorial, dan pemahaman bacaan tingkat N1.',
    totalTimeMinutes: 25,
    totalQuestions: 5,
    maxScore: 180,
    passingScore: 100,
    badgeColor: '#D6A044',
    sections: [
      {
        id: 'n1_sec_1',
        type: 'gengo_chishiki',
        title: 'Huruf, Kosakata & Tata Bahasa N1',
        japaneseTitle: '言語知識（文字・語彙・文法）',
        timeLimitMinutes: 15,
        passingScore: 19,
        maxScore: 120,
        instructions: 'Pilihlah jawaban yang paling tepat pada konteks akademis dan sastra tingkat N1.',
        questions: [
          {
            id: 'n1_q1',
            mondaiNumber: 1,
            mondaiTitle: '問題１　___の ことばの 読み方として 最もよいものを えらびなさい。',
            questionNumber: 1,
            questionText: '社会制度の 抜本的な <u>刷新</u>が 求められている。',
            options: ['さっしん', 'さつしん', 'せんしん', 'そうしん'],
            correctAnswerIndex: 0,
            explanation: '「刷新」 dibaca 「さっしん」 yang berarti pembaruan mendasar / reformasi total.',
            indonesianTranslation: 'Diperlukan pembaruan mendasar terhadap sistem sosial.'
          },
          {
            id: 'n1_q2',
            mondaiNumber: 2,
            mondaiTitle: '問題２　（　）に 入れるのに 最もよいものを えらびなさい。',
            questionNumber: 2,
            questionText: '厳しい 批判を 受けた（　）、彼の 信念は 揺らがなかった。',
            options: ['ところで', 'ところを', 'ばかりに', 'ものの'],
            correctAnswerIndex: 0,
            explanation: '「〜たところで」 dalam kalimat negatif berarti "meskipun telah melakukan ~, tetap saja tidak ~".',
            indonesianTranslation: 'Meskipun menerima kritik keras, keyakinannya tidak goyah.'
          }
        ]
      },
      {
        id: 'n1_sec_2',
        type: 'bunpou_dokkai',
        title: 'Pemahaman Bacaan N1',
        japaneseTitle: '読解',
        timeLimitMinutes: 10,
        passingScore: 19,
        maxScore: 60,
        instructions: 'Analisis argumen penulis pada kutipan berikut.',
        questions: [
          {
            id: 'n1_q3',
            mondaiNumber: 3,
            mondaiTitle: '問題３　文章を 読んで 質問に 答えなさい。',
            questionNumber: 3,
            passageText: '技術革新は 利便性を もたらす 一方、人間の 思考力を 鈍らせる 危険性も 孕んでいる。道具に 頼り切る のではなく、主体的に 使いこなす 姿勢が 不可欠だ。',
            questionText: '筆者が 主張している 態度は どれか。',
            options: [
              '技術に 依存せず、主体的に 活用する 姿勢',
              '技術革新を すべて 否定する 姿勢',
              '思考力よりも 利便性を 優先する 姿勢',
              '道具の 使用を 完全に 禁止する 姿勢'
            ],
            correctAnswerIndex: 0,
            explanation: 'Penulis menekankan pentingnya tidak bergantung sepenuhnya pada alat, melainkan menggunakannya secara aktif/subjektif (主体的に使いこなす).',
            indonesianTranslation: 'Sikap apa yang ditegaskan oleh penulis?'
          },
          {
            id: 'n1_q4',
            mondaiNumber: 4,
            mondaiTitle: '問題４　___の ことばの 意味に 最も 近いものを えらびなさい。',
            questionNumber: 4,
            questionText: '彼は どんな 困難にも <u>屈せず</u>、研究を 続けた。',
            options: ['負けず', '気づかず', '頼らず', '迷わず'],
            correctAnswerIndex: 0,
            explanation: '「屈する（くっする）」 berarti menyerah/tunduk pada tekanan, sehingga 「屈せず」 bermakna "tidak menyerah / tidak kalah (負けず)".',
            indonesianTranslation: 'Ia tidak menyerah pada kesulitan apa pun dan terus melanjutkan penelitiannya.'
          },
          {
            id: 'n1_q5',
            mondaiNumber: 5,
            mondaiTitle: '問題５　（　）に 入れるのに 最もよいものを えらびなさい。',
            questionNumber: 5,
            questionText: '当事者の 同意（　）、個人情報を 第三者に 提供することは 許されない。',
            options: ['なくして', 'ながらに', '極まって', 'あっての'],
            correctAnswerIndex: 0,
            explanation: '「〜なくして（は）」 merupakan ungkapan formal N1 yang berarti "tanpa adanya ~ (sesuatu tidak dapat terjadi/dibenarkan)".',
            indonesianTranslation: 'Tanpa persetujuan pihak yang bersangkutan, memberikan data pribadi kepada pihak ketiga tidak dapat dibenarkan.'
          }
        ]
      }
    ]
  }
];
