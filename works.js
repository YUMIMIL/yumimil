const projects = [
  {
    "cat": "App",
    "name": "守護者診断",
    "type": "Mini App",
    "url": "https://reborn-guardian.vercel.app",
    "state": "Live",
    "tools": [
      "Next.js",
      "React",
      "Vercel"
    ],
    "id": "guardian",
    "eng": "Guardian Quiz",
    "jaDesc": "直感で答える10の質問から、『家庭教師ヒットマンREBORN!』に登場する7つの炎の属性のうち、自分に近いタイプを診断するミニアプリです。",
    "enDesc": "A ten-question quiz that matches your instincts to one of the seven flame attributes in Reborn!.",
    "date": "2026.04"
  },
  {
    "cat": "Tool",
    "name": "PIGMENT",
    "type": "Design Tool",
    "url": "https://pigment.yumimil.com",
    "state": "Live",
    "tools": [
      "K-means++",
      "Stripe",
      "Google OAuth"
    ],
    "id": "pigment",
    "eng": "PIGMENT",
    "jaDesc": "好きな写真の色を、そのままデザインに使えるように。画像から最大10色を取り出し、CSSやTailwind、Figma Variables、JSONで書き出せます。画像はブラウザ内で処理します。",
    "enDesc": "Turn the colors in a photograph into a working palette. PIGMENT extracts up to ten colors and exports them to CSS, Tailwind, Figma Variables or JSON. The image stays in your browser.",
    "art": 0,
    "jaLead": "好きな写真を、配色見本に。",
    "enLead": "From a photograph to a ready-to-use color palette.",
    "date": "2026.04"
  },
  {
    "cat": "App",
    "name": "ゆらり",
    "type": "Puzzle Game",
    "url": "https://yurari-pwa.vercel.app",
    "state": "Live",
    "tools": [
      "PWA",
      "JavaScript",
      "Canvas"
    ],
    "id": "yurari",
    "eng": "Yurari",
    "jaDesc": "同じ色のピースを3つ以上つなげると、ふわっと消えるパズル。パステルカラーのピースが揺れる様子や、連鎖がつながる心地よさを楽しめます。スマホのホーム画面にも追加できます。",
    "enDesc": "Match three or more pieces of the same color. Soft, floating shapes and cascading combos give this little puzzle its rhythm. You can add it to your phone’s home screen.",
    "art": 3,
    "jaLead": "揺れるピースをつなぐパズル。",
    "enLead": "A pastel puzzle for a quiet break.",
    "date": "2026.04"
  },
  {
    "cat": "Automation",
    "name": "クリニック納品管理自動化",
    "type": "Business Automation",
    "state": "Live",
    "tools": [
      "GAS",
      "Claude API",
      "LINE Messaging API"
    ],
    "id": "delivery",
    "eng": "Clinic Deliveries",
    "jaDesc": "書式の異なる納品書を一枚ずつ確認する手間を減らすための仕組みです。Google ドライブに届くPDFをClaude APIで読み取り、毎晩21時に、納品内容をLINEのグループにまとめて届けます。",
    "enDesc": "An automated daily digest for a clinic. Claude reads delivery slips in various PDF formats from Google Drive and sends a summary to the team’s LINE group at 9 pm.",
    "date": "2026.04"
  },
  {
    "cat": "AI Agent",
    "name": "NYX",
    "type": "AI Agent",
    "url": "https://nyx-trader.vercel.app/",
    "state": "Live",
    "tools": [
      "Claude API",
      "Firebase",
      "Finance API"
    ],
    "id": "nyx",
    "eng": "NYX",
    "jaDesc": "株価とニュースを追い、売買のシグナルを通知するAIエージェント。保有銘柄の構成を分析し、ポートフォリオの見直し案も提示します。",
    "enDesc": "An AI agent that monitors prices and news, flags trading signals, and reviews portfolio allocation to suggest possible rebalancing.",
    "date": "2026.04"
  },
  {
    "cat": "App",
    "name": "AI Kanojo",
    "type": "Emotional AI",
    "state": "In dev",
    "tools": [
      "Claude API",
      "React",
      "Emotion Design"
    ],
    "id": "ai-kanojo",
    "eng": "AI Kanojo",
    "jaDesc": "街のお店を提案したり、写真を送ったり。キャラクターごとの個性や会話の間を大切にした、チャット形式の恋愛シミュレーションです。",
    "enDesc": "A relationship simulation told through chat. Characters share photos and suggest real places around town, each at their own conversational pace.",
    "date": "2026.04"
  },
  {
    "cat": "AI Agent",
    "name": "HANA",
    "type": "AI Agent",
    "state": "Coming soon",
    "tools": [
      "Firebase",
      "Claude API",
      "Instagram API"
    ],
    "id": "hana",
    "eng": "HANA",
    "jaDesc": "クリニックのSNS運用を支援するAIエージェント。月ごとの投稿内容を考え、原稿をまとめて用意する「おまかせモード」を備えています。",
    "enDesc": "A social media assistant for clinics. Its automatic mode plans and drafts a month’s worth of social posts.",
    "date": "2026.04"
  },
  {
    "cat": "AI Agent",
    "name": "LENS",
    "type": "AI Agent",
    "state": "Coming soon",
    "tools": [
      "Claude API",
      "Firebase",
      "Analytics"
    ],
    "id": "lens",
    "eng": "LENS",
    "jaDesc": "CSVファイルを取り込むと、6種類の切り口でマーケティングデータを分析。数字の中にある変化や傾向を言葉で伝えるAIエージェントです。",
    "enDesc": "A marketing analyst that reads CSV files, examines them in six modes and describes the patterns it finds.",
    "date": "2026.04"
  },
  {
    "cat": "AI Agent",
    "name": "AXIS",
    "type": "AI Agent",
    "state": "Coming soon",
    "tools": [
      "Claude API",
      "Firebase",
      "Dashboard"
    ],
    "id": "axis",
    "eng": "AXIS",
    "jaDesc": "クリニックの経営指標を見守り、変化のあった数字と、次に見直したい業務を提案するAIエージェントです。",
    "enDesc": "An operations assistant that follows a clinic’s key metrics, identifies changes and suggests where to look more closely.",
    "date": "2026.04"
  },
  {
    "cat": "AI Agent",
    "name": "Paletta",
    "type": "AI Agent",
    "state": "Coming soon",
    "tools": [
      "Claude API",
      "Next.js",
      "Firebase"
    ],
    "id": "paletta",
    "eng": "Paletta",
    "jaDesc": "参考にしたいサイトのURLとフィードバックをもとに、14種類のスタイルと配色を組み合わせて、ランディングページのデザインを一度に4案提案します。",
    "enDesc": "A design assistant that learns from reference sites and feedback. It draws on 14 styles and a range of palettes to propose four landing page designs at a time.",
    "date": "2026.04"
  },
  {
    "cat": "App",
    "name": "Lumen",
    "type": "AI Education",
    "state": "Coming soon",
    "tools": [
      "Claude API",
      "Next.js",
      "Firebase"
    ],
    "id": "lumen",
    "eng": "Lumen",
    "jaDesc": "医学生のための学習アプリ。2人のAIキャラクターと、チャットやクイズを通して復習できます。会話を重ねると、少しずつ話し方が変わります。",
    "enDesc": "A study companion for medical students. Two AI characters lead quizzes and conversations, adjusting their tone as they get to know the student.",
    "date": "2026.04"
  },
  {
    "cat": "App",
    "name": "Gantt",
    "type": "Project Management",
    "state": "Coming soon",
    "tools": [
      "Next.js",
      "React",
      "Tailwind CSS"
    ],
    "id": "gantt",
    "eng": "Gantt",
    "jaDesc": "複数のプロダクトの開発工程を、一つの時間軸に並べるツールです。ガントチャートをドラッグしながら、開発の順番や収益化のタイミングを調整できます。",
    "enDesc": "A single timeline for multiple products. Drag tasks on a Gantt chart to adjust priorities, development phases and monetization plans.",
    "date": "2026.04"
  },
  {
    "cat": "App",
    "name": "SaaS Founder",
    "type": "Simulation Game",
    "state": "Coming soon",
    "tools": [
      "Next.js",
      "Firebase",
      "Framer Motion"
    ],
    "id": "saas-founder",
    "eng": "SaaS Founder",
    "jaDesc": "SaaS企業の経営を24か月分体験するゲーム。毎月の継続売上や顧客獲得コスト、解約率を見ながら、ユーザーが求めているプロダクトを探ります。",
    "enDesc": "Run a software company for 24 simulated months. Balance recurring revenue, acquisition costs and churn as you search for product–market fit.",
    "date": "2026.04"
  },
  {
    "cat": "App",
    "name": "animind",
    "type": "AI Diagnosis",
    "state": "Coming soon",
    "tools": [
      "Claude API",
      "Firebase"
    ],
    "id": "animind",
    "eng": "animind",
    "jaDesc": "AIとの会話を通じて、ものごとの考え方のくせを振り返るアプリ。チャットでの回答から、思考の傾向をタイプ別に紹介します。",
    "enDesc": "A conversational quiz that reflects on patterns in your replies and suggests a thinking style.",
    "date": "2026.04"
  },
  {
    "cat": "App",
    "name": "ろあ",
    "type": "AI Chatbot",
    "state": "Live",
    "tools": [
      "Claude API",
      "LINE API",
      "Firebase"
    ],
    "id": "roa",
    "eng": "Roa",
    "jaDesc": "美容クリニックの公式LINEで、肌の悩みや施術についての質問に24時間応答するAIチャットボット。メニュー選びから予約までを案内します。",
    "enDesc": "A 24-hour chatbot on the clinic’s official LINE account. It answers questions about skin concerns and available services, then guides visitors to booking.",
    "date": "2026.03"
  },
  {
    "cat": "Automation",
    "name": "Square × LINE",
    "type": "Business Automation",
    "state": "Live",
    "tools": [
      "Square API",
      "LINE API",
      "Node.js"
    ],
    "id": "square-line",
    "eng": "Square × LINE",
    "jaDesc": "クリニックの一日の売上を、スマホでさっと確認できるように。Squareから売上データを取得し、見やすい画像のレポートにして毎日LINEで配信します。",
    "enDesc": "A daily sales report designed for mobile. It turns the clinic’s Square data into an image and delivers it to LINE each day.",
    "date": "2026.03"
  },
  {
    "cat": "App",
    "name": "tably",
    "type": "LINE Tool",
    "url": "https://richmenu-lp.web.app/",
    "state": "Live",
    "tools": [
      "LINE API",
      "LIFF",
      "Next.js"
    ],
    "id": "tably",
    "eng": "tably",
    "jaDesc": "予約、メニュー、SNS。LINE公式アカウントで伝えたいことが増えると、一枚の画面には収まりません。tablyはリッチメニューを2つのタブに分けて、目的のページまで迷わず進めるようにするツールです。",
    "enDesc": "When a single LINE rich menu gets crowded, tably splits it into two tabs. It gives bookings, service menus and social links their own place, so customers can find what they need.",
    "art": 1,
    "jaLead": "LINEのメニューを2つのタブに。",
    "enLead": "Two tabs for a clearer LINE menu.",
    "date": "2026.03"
  },
  {
    "cat": "App",
    "name": "こえ",
    "type": "AAC App",
    "url": "https://koe-app-nine.vercel.app/",
    "state": "Live",
    "tools": [
      "Next.js",
      "Firebase",
      "Web Speech API"
    ],
    "id": "koe",
    "eng": "Koe",
    "jaDesc": "声を出すことや手を動かすことが難しい方のための、意思伝達アプリです。スペースキーひとつで、五十音から文字を選び、気持ちを伝えたり、チャットでやりとりしたりできます。",
    "enDesc": "A communication app for people with limited speech or movement. With just the space bar, a user can select Japanese characters, express a feeling or take part in a chat.",
    "art": 2,
    "jaLead": "キーひとつで、気持ちを伝える。",
    "enLead": "One key for sharing words and feelings.",
    "date": "2026.03"
  },
  {
    "cat": "AI Agent",
    "name": "Kira",
    "type": "AI Agent",
    "url": "https://kira-coral-two.vercel.app/",
    "state": "Live",
    "tools": [
      "Firebase",
      "Claude API",
      "GitHub"
    ],
    "id": "kira",
    "eng": "Kira",
    "jaDesc": "東京で暮らす、ちょっと夢見がちなAIエージェント。専用のGitHubリポジトリとXアカウントを持ち、Firebaseを使って記憶を蓄積します。",
    "enDesc": "A Tokyo-based AI character with a dreamy personality, a GitHub repository and an X account of her own. She builds a persistent memory using Firebase.",
    "date": "2026.03"
  }
];
