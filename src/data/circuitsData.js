// Official 2027 FIA F1 World Championship 24-Round Calendar
// Authentic GPS-projected SVG track outlines (bacinger/f1-circuits, viewBox 0 0 240 160)
// Real 10-race Pole-to-Win stats (Jolpica F1 API) & 10-race Physical Safety Car stats (TracingInsights safety_cars.csv)

export const DEFAULT_CIRCUITS_2027 = [
  {
    "round": 1,
    "id": "bahrain",
    "sprint": true,
    "name": "巴林大獎賽",
    "enName": "Bahrain Grand Prix",
    "circuitName": "Bahrain International Circuit",
    "country": "巴林",
    "city": "Sakhir",
    "flag": "🇧🇭",
    "lat": 26.0325,
    "lng": 50.5106,
    "raceDateTaipei": "2027-03-14T23:00:00+08:00",
    "lengthKm": 5.412,
    "laps": 57,
    "scRate": 67,
    "poleWinRate": 60,
    "overtakingDifficulty": 2,
    "tags": [
      "開幕戰",
      "衝刺賽週末",
      "夜賽高輪胎磨耗"
    ],
    "climateFallback": {
      "month": "3月",
      "tempRange": "18°C ~ 26°C",
      "rainChance": "5%",
      "note": "乾燥沙漠夜賽，風沙大"
    },
    "defaultBrief": "2027 賽季開幕戰兼衝刺賽週末！薩基爾瀝青極度粗糙、後輪熱衰退嚴重，多段直線搭配重煞彎讓底切與超車機會豐富。",
    "svgPath": "M 79.6 76.7 L 82.0 16.2 L 83.9 16.3 L 90.9 22.2 L 104.6 19.3 L 160.0 30.0 L 162.9 31.6 L 162.4 35.7 L 144.5 51.6 L 140.2 60.1 L 137.7 61.6 L 129.6 60.8 L 124.9 61.9 L 110.9 79.1 L 108.0 80.4 L 106.6 75.3 L 111.6 44.4 L 109.9 39.4 L 103.4 34.9 L 101.2 49.4 L 99.8 74.8 L 98.5 107.5 L 99.8 111.6 L 105.8 112.7 L 114.0 109.0 L 117.9 104.2 L 122.1 94.2 L 125.4 90.9 L 130.8 88.7 L 136.8 89.2 L 148.7 95.0 L 152.0 97.8 L 153.7 102.2 L 149.3 106.7 L 83.9 143.3 L 80.0 143.2 L 76.8 134.6 L 79.6 76.7 Z",
    "startPoint": [
      79.6,
      76.7
    ],
    "poleSample": "2017–25 6/10",
    "scSample": "2017–25 6/9",
    "tacticalTip": "開幕戰可靠性變數高，退賽總數建議偏高預估！T1 與 T4 重煞區超車頻繁，輪胎衰退快、兩停底切威力大，中游車隊常在最後一停洗牌搶下 P10。"
  },
  {
    "round": 2,
    "id": "saudi",
    "sprint": false,
    "name": "沙烏地阿拉伯大獎賽",
    "enName": "Saudi Arabian Grand Prix",
    "circuitName": "Jeddah Corniche Circuit",
    "country": "沙烏地阿拉伯",
    "city": "Jeddah",
    "flag": "🇸🇦",
    "lat": 21.6319,
    "lng": 39.1044,
    "raceDateTaipei": "2027-03-22T01:00:00+08:00",
    "lengthKm": 6.174,
    "laps": 50,
    "scRate": 100,
    "poleWinRate": 60,
    "overtakingDifficulty": 3,
    "tags": [
      "極速街道賽",
      "安全車保證",
      "零容錯護牆"
    ],
    "climateFallback": {
      "month": "3月",
      "tempRange": "22°C ~ 31°C",
      "rainChance": "3%",
      "note": "紅海沿岸夜賽，濕度偏高"
    },
    "defaultBrief": "吉達是全年最快的街道賽道，緊貼水泥牆且歷史安全車出動率高達 85%，預測 SC 次數與退賽風險建議偏高配置。",
    "svgPath": "M 126.6 114.6 L 120.0 95.4 L 116.7 94.4 L 118.2 88.0 L 116.1 74.9 L 111.9 70.4 L 113.8 62.3 L 110.0 56.1 L 110.3 50.6 L 114.9 46.9 L 117.2 37.4 L 116.5 18.1 L 114.1 16.0 L 111.7 17.0 L 110.8 19.5 L 114.2 27.8 L 114.4 33.3 L 111.3 43.5 L 106.8 46.8 L 106.3 51.7 L 110.1 63.5 L 110.5 72.1 L 115.7 83.7 L 114.9 95.1 L 118.5 99.7 L 119.3 103.4 L 114.9 113.6 L 114.4 120.5 L 116.5 128.3 L 120.8 135.5 L 124.6 139.3 L 132.6 143.8 L 133.6 141.9 L 126.6 114.6 Z",
    "startPoint": [
      126.6,
      114.6
    ],
    "poleSample": "2021–25 3/5",
    "scSample": "2021–25 5/5",
    "tacticalTip": "吉達歷史實體安全車率達 100% (5/5)，SC 次數強烈建議押 1～2 次！高速盲彎貼牆容錯為零，首圈 T1–T2 與 T22 易爆發首退，最大進步獎看重煞尾流超車。"
  },
  {
    "round": 3,
    "id": "australia",
    "sprint": true,
    "name": "澳洲大獎賽",
    "enName": "Australian Grand Prix",
    "circuitName": "Albert Park Circuit",
    "country": "澳洲",
    "city": "Melbourne",
    "flag": "🇦🇺",
    "lat": -37.8497,
    "lng": 144.968,
    "raceDateTaipei": "2027-04-04T13:00:00+08:00",
    "lengthKm": 5.278,
    "laps": 58,
    "scRate": 60,
    "poleWinRate": 50,
    "overtakingDifficulty": 3,
    "tags": [
      "衝刺賽週末",
      "半街道賽道",
      "高安全車率"
    ],
    "climateFallback": {
      "month": "4月",
      "tempRange": "13°C ~ 21°C",
      "rainChance": "30%",
      "note": "南半球秋季涼爽，偶有海風陣雨"
    },
    "defaultBrief": "阿爾伯特公園為高速半街道賽道，牆壁距離近且安全車率高，首圈混戰與進站時機常左右頒獎台與退賽數。",
    "svgPath": "M 109.1 110.5 L 92.5 93.8 L 93.9 87.9 L 93.1 83.6 L 76.6 65.4 L 67.8 50.4 L 68.9 48.8 L 77.5 46.5 L 77.5 31.3 L 78.6 29.8 L 88.4 23.0 L 104.1 16.0 L 110.5 19.9 L 120.4 22.1 L 124.9 26.3 L 126.7 30.6 L 129.0 45.8 L 124.1 54.5 L 121.6 69.1 L 122.5 77.3 L 124.9 83.1 L 129.4 89.0 L 137.1 95.8 L 149.4 97.9 L 161.5 107.9 L 166.0 114.9 L 172.2 137.1 L 155.8 144.0 L 152.0 142.2 L 144.4 129.2 L 137.5 135.1 L 133.4 135.1 L 109.1 110.5 Z",
    "startPoint": [
      109.1,
      110.5
    ],
    "poleSample": "2015–26 5/10",
    "scSample": "2015–26 6/10",
    "tacticalTip": "墨爾本半街道賽牆近且緩衝小，T1、T3 與高速 T9–T10 頻傳失誤引發安全車。開季前段各隊調校未定，P10 靶心區常出現冷門中游車手，SC 建議押 1～2 次。"
  },
  {
    "round": 4,
    "id": "japan",
    "sprint": true,
    "name": "日本大獎賽",
    "enName": "Japanese Grand Prix",
    "circuitName": "Suzuka International Racing Course",
    "country": "日本",
    "city": "Suzuka",
    "flag": "🇯🇵",
    "lat": 34.8431,
    "lng": 136.541,
    "raceDateTaipei": "2027-04-11T13:00:00+08:00",
    "lengthKm": 5.807,
    "laps": 53,
    "scRate": 50,
    "poleWinRate": 80,
    "overtakingDifficulty": 4,
    "tags": [
      "衝刺賽週末",
      "高速S彎",
      "8字形賽道"
    ],
    "climateFallback": {
      "month": "4月",
      "tempRange": "11°C ~ 19°C",
      "rainChance": "38%",
      "note": "櫻花季氣候多變，午後偶有陣雨"
    },
    "defaultBrief": "鈴鹿經典 8 字形高速技術賽道，第一計時段連續 S 彎極度考驗空力下壓力，排位賽位置幾乎決定正賽走向。",
    "svgPath": "M 193.6 83.8 L 222.8 119.6 L 224.0 125.2 L 222.0 132.0 L 218.9 135.1 L 215.4 135.5 L 211.9 133.5 L 199.7 115.9 L 191.5 115.0 L 187.5 113.2 L 181.4 98.7 L 177.8 96.6 L 168.0 95.6 L 164.5 93.5 L 162.1 86.2 L 165.6 74.2 L 163.6 69.6 L 159.2 66.9 L 149.4 63.5 L 142.2 64.0 L 132.6 69.6 L 120.0 84.6 L 103.2 86.2 L 99.5 74.5 L 96.1 54.7 L 96.4 49.9 L 100.4 40.4 L 99.0 38.4 L 96.4 38.8 L 87.7 52.8 L 82.8 57.3 L 78.1 59.2 L 67.0 59.8 L 52.4 55.0 L 45.4 49.8 L 40.0 42.2 L 32.2 25.6 L 28.4 24.5 L 21.4 25.4 L 16.4 29.3 L 16.1 33.1 L 18.5 37.6 L 39.1 53.3 L 52.7 59.6 L 104.2 77.6 L 110.2 76.7 L 119.9 71.9 L 141.4 53.6 L 146.4 56.6 L 154.5 51.7 L 162.4 52.2 L 172.8 58.7 L 193.6 83.8 Z",
    "startPoint": [
      193.6,
      83.8
    ],
    "poleSample": "2015–26 8/10",
    "scSample": "2015–26 5/10",
    "tacticalTip": "鈴鹿近 10 屆桿位奪冠率高達 80%，排位賽幾乎定生死！超車困難，P1–P3 建議緊跟排位前排強隊；T1 進彎與髮夾彎偶發擦碰，退賽與 SC 偏中低配置。"
  },
  {
    "round": 5,
    "id": "china",
    "sprint": false,
    "name": "中國大獎賽",
    "enName": "Chinese Grand Prix",
    "circuitName": "Shanghai International Circuit",
    "country": "中國",
    "city": "Shanghai",
    "flag": "🇨🇳",
    "lat": 31.3389,
    "lng": 121.2197,
    "raceDateTaipei": "2027-04-18T15:00:00+08:00",
    "lengthKm": 5.451,
    "laps": 56,
    "scRate": 60,
    "poleWinRate": 70,
    "overtakingDifficulty": 2,
    "tags": [
      "超長大直線",
      "輪胎殺手",
      "超車熱點"
    ],
    "climateFallback": {
      "month": "4月",
      "tempRange": "13°C ~ 21°C",
      "rainChance": "35%",
      "note": "春季氣候多變，前輪容易顆粒化"
    },
    "defaultBrief": "上海「上」字型賽道擁有超長背直線與連續蝸牛彎，左前輪負荷極大，T14 髮夾彎是全場最佳重煞超車點。",
    "svgPath": "M 85.7 130.6 L 70.3 133.6 L 64.8 131.0 L 62.3 128.3 L 60.8 121.1 L 63.6 115.6 L 68.8 114.4 L 71.5 116.0 L 70.7 124.1 L 74.3 127.3 L 77.6 126.1 L 79.0 123.6 L 79.8 116.1 L 56.9 88.6 L 47.0 60.6 L 48.8 59.2 L 50.9 59.6 L 54.8 62.5 L 61.4 70.3 L 72.2 88.9 L 75.7 92.7 L 80.3 94.8 L 85.5 95.3 L 92.8 92.4 L 96.9 88.4 L 103.2 75.9 L 108.6 72.5 L 113.0 72.5 L 116.4 74.3 L 124.7 87.3 L 128.9 87.0 L 133.8 80.4 L 134.1 76.7 L 106.1 30.1 L 103.8 30.0 L 97.7 35.1 L 94.8 33.5 L 91.6 28.6 L 91.8 22.7 L 94.0 18.8 L 97.7 16.7 L 104.0 16.1 L 110.7 18.7 L 115.7 24.5 L 192.4 140.6 L 192.9 143.1 L 190.7 143.9 L 184.2 139.9 L 163.7 112.6 L 85.7 130.6 Z",
    "startPoint": [
      85.7,
      130.6
    ],
    "poleSample": "2013–26 7/10",
    "scSample": "2013–26 6/10",
    "tacticalTip": "上海背直線底端 T14 髮夾彎是全場頭號超車熱區，罰退強隊極易奪下最大進步獎！左前輪顆粒化嚴重，T1–T2 蝸牛彎首圈擁擠易爆首退，SC 機率達六成。"
  },
  {
    "round": 6,
    "id": "miami",
    "sprint": false,
    "name": "邁阿密大獎賽",
    "enName": "Miami Grand Prix",
    "circuitName": "Miami International Autodrome",
    "country": "美國",
    "city": "Miami",
    "flag": "🇺🇸",
    "lat": 25.9581,
    "lng": -80.2389,
    "raceDateTaipei": "2027-05-03T04:00:00+08:00",
    "lengthKm": 5.412,
    "laps": 57,
    "scRate": 60,
    "poleWinRate": 20,
    "overtakingDifficulty": 2,
    "tags": [
      "高速直線",
      "低速窄彎",
      "酷熱高濕"
    ],
    "climateFallback": {
      "month": "5月",
      "tempRange": "24°C ~ 30°C",
      "rainChance": "40%",
      "note": "熱帶高溫高濕，午後雷陣雨機率高"
    },
    "defaultBrief": "邁阿密結合超長高速段與狹窄低速減速彎，安全車時機常徹底洗牌領先集團，中游車隊在 T11 與 T17 擁有極佳超車機會。",
    "svgPath": "M 118.6 61.7 L 147.6 80.8 L 146.5 83.6 L 138.6 90.1 L 138.0 102.5 L 136.5 105.5 L 131.0 109.9 L 120.7 113.0 L 110.0 112.3 L 72.7 90.7 L 65.9 90.5 L 55.1 96.7 L 51.6 97.3 L 45.0 95.3 L 38.9 89.6 L 32.3 87.3 L 24.5 89.2 L 19.1 92.8 L 16.0 99.9 L 16.8 105.0 L 20.2 107.7 L 30.2 106.9 L 52.4 111.5 L 89.9 110.2 L 118.6 119.8 L 136.1 121.3 L 145.3 119.8 L 184.1 105.6 L 203.2 95.9 L 212.0 89.2 L 210.2 86.2 L 204.5 82.4 L 202.9 77.1 L 205.5 72.0 L 217.2 71.1 L 220.7 68.1 L 224.0 62.2 L 220.7 59.2 L 223.3 48.5 L 221.9 46.1 L 43.4 38.7 L 41.2 39.2 L 41.5 43.2 L 52.7 51.0 L 59.5 51.7 L 77.4 44.7 L 89.8 45.0 L 118.6 61.7 Z",
    "startPoint": [
      118.6,
      61.7
    ],
    "poleSample": "2022–26 1/5",
    "scSample": "2022–26 3/5",
    "tacticalTip": "邁阿密桿位奪冠率僅 20% (1/5)，前排爆冷機率極高！長直線尾流搭配 T11、T17 強攻，中游亂鬥激烈，安全車時機常改寫領獎台與 P10 落點。"
  },
  {
    "round": 7,
    "id": "canada",
    "sprint": true,
    "name": "加拿大大獎賽",
    "enName": "Canadian Grand Prix",
    "circuitName": "Circuit Gilles-Villeneuve",
    "country": "加拿大",
    "city": "Montreal",
    "flag": "🇨🇦",
    "lat": 45.5,
    "lng": -73.5228,
    "raceDateTaipei": "2027-05-24T02:00:00+08:00",
    "lengthKm": 4.361,
    "laps": 70,
    "scRate": 60,
    "poleWinRate": 70,
    "overtakingDifficulty": 2,
    "tags": [
      "衝刺賽週末",
      "冠軍之牆",
      "高安全車率"
    ],
    "climateFallback": {
      "month": "5月",
      "tempRange": "11°C ~ 21°C",
      "rainChance": "42%",
      "note": "聖勞倫斯河畔陣雨頻繁"
    },
    "defaultBrief": "蒙特婁屬於停走型賽道，對煞車散熱與出彎牽引力要求極高，最後一彎的「冠軍之牆」屢屢引發安全車與退賽潮。",
    "svgPath": "M 134.0 108.7 L 137.4 125.4 L 136.7 138.5 L 140.8 141.5 L 138.7 144.0 L 133.2 142.8 L 127.2 139.8 L 120.2 133.6 L 119.8 128.0 L 109.4 116.0 L 108.5 102.1 L 103.6 101.5 L 100.7 97.7 L 99.2 85.0 L 99.6 74.3 L 103.0 58.9 L 108.4 55.0 L 111.5 43.3 L 113.0 29.6 L 111.4 16.1 L 113.1 16.6 L 113.9 23.2 L 123.6 47.3 L 133.0 92.1 L 131.1 95.1 L 134.0 108.7 Z",
    "startPoint": [
      134.0,
      108.7
    ],
    "poleSample": "2015–26 7/10",
    "scSample": "2015–26 6/10",
    "tacticalTip": "蒙特婁「冠軍之牆」與狹窄路肩是安全車常客（60%），重煞出彎極度考驗煞車散熱與可靠性，退賽總數可略為拉高；桿位奪冠率七成，P1 可優先鎖定排位王者。"
  },
  {
    "round": 8,
    "id": "monaco",
    "sprint": true,
    "name": "摩納哥大獎賽",
    "enName": "Monaco Grand Prix",
    "circuitName": "Circuit de Monaco",
    "country": "摩納哥",
    "city": "Monaco",
    "flag": "🇲🇨",
    "lat": 43.7347,
    "lng": 7.4206,
    "raceDateTaipei": "2027-06-06T21:00:00+08:00",
    "lengthKm": 3.337,
    "laps": 78,
    "scRate": 50,
    "poleWinRate": 60,
    "overtakingDifficulty": 5,
    "tags": [
      "衝刺賽週末",
      "最高下壓力",
      "排位即決賽"
    ],
    "climateFallback": {
      "month": "6月",
      "tempRange": "18°C ~ 25°C",
      "rainChance": "22%",
      "note": "地中海晴朗溫暖，偶有短暫海風陣雨"
    },
    "defaultBrief": "摩納哥街道極度狹窄，排位賽桿位奪冠率超過七成；首圈與隧道出口極易爆發連環撞與安全車，2027 更加入衝刺賽增添變數！",
    "svgPath": "M 134.8 41.0 L 136.4 35.7 L 150.8 16.3 L 154.4 17.2 L 155.4 22.1 L 160.3 29.3 L 161.8 27.6 L 157.5 22.3 L 157.6 19.3 L 165.2 16.5 L 168.0 16.8 L 168.0 27.0 L 165.3 41.7 L 161.0 50.4 L 153.5 59.2 L 136.1 68.4 L 116.8 73.0 L 114.9 76.1 L 110.9 75.4 L 82.6 79.4 L 80.6 82.7 L 78.3 89.1 L 77.9 98.4 L 82.3 103.4 L 84.9 118.2 L 82.3 120.9 L 82.3 123.2 L 87.6 134.1 L 94.7 138.9 L 95.7 141.1 L 94.6 142.6 L 85.7 143.8 L 78.7 132.0 L 73.6 114.6 L 71.7 94.7 L 74.0 77.7 L 110.3 69.7 L 122.5 64.4 L 135.9 61.7 L 140.4 58.0 L 142.0 52.3 L 139.9 46.4 L 134.8 41.0 Z",
    "startPoint": [
      134.8,
      41.0
    ],
    "poleSample": "2016–26 6/10",
    "scSample": "2016–26 5/10",
    "tacticalTip": "摩納哥超車幾乎不可能，排位賽就是決賽！P1–P3 強烈建議依排位順序鎖定；首圈聖德沃特 T1 與隧道口減速彎是首退高發區，一旦撞牆常直接紅旗或安全車。"
  },
  {
    "round": 9,
    "id": "portugal",
    "sprint": false,
    "name": "葡萄牙大獎賽",
    "enName": "Portuguese Grand Prix",
    "circuitName": "Autódromo Internacional do Algarve",
    "country": "葡萄牙",
    "city": "Portimão",
    "flag": "🇵🇹",
    "lat": 37.227,
    "lng": -8.6267,
    "raceDateTaipei": "2027-06-20T21:00:00+08:00",
    "lengthKm": 4.653,
    "laps": 66,
    "scRate": 50,
    "poleWinRate": 50,
    "overtakingDifficulty": 2,
    "tags": [
      "2027回歸",
      "雲霄飛車起伏",
      "盲彎考驗"
    ],
    "climateFallback": {
      "month": "6月",
      "tempRange": "18°C ~ 27°C",
      "rainChance": "10%",
      "note": "阿爾加維晴朗乾燥，午後陣風強勁"
    },
    "defaultBrief": "波爾蒂芒 2027 重返賽曆！以劇烈的雲霄飛車式高低落差與盲彎聞名，多路線攻防精彩，強風與抓地力變化是關鍵變數。",
    "svgPath": "M 94.6 69.7 L 82.5 27.9 L 83.0 26.0 L 97.3 16.0 L 113.3 20.2 L 112.6 23.4 L 103.4 29.1 L 101.8 35.3 L 119.0 92.1 L 121.7 90.5 L 123.8 69.6 L 122.6 63.5 L 113.9 46.4 L 113.6 43.0 L 121.5 32.5 L 126.1 33.1 L 131.4 66.5 L 133.2 71.2 L 137.2 74.7 L 153.0 82.8 L 155.9 86.3 L 157.6 91.5 L 155.8 94.5 L 137.7 100.3 L 133.3 105.7 L 130.7 121.9 L 132.6 125.2 L 136.2 124.6 L 148.2 111.1 L 151.9 111.2 L 153.6 112.8 L 155.8 118.1 L 155.4 121.2 L 152.5 125.7 L 141.9 138.5 L 137.5 141.8 L 131.0 144.0 L 123.2 143.0 L 118.5 140.5 L 113.2 134.2 L 94.6 69.7 Z",
    "startPoint": [
      94.6,
      69.7
    ],
    "poleSample": "2020–21 1/2",
    "scSample": "2020–21 1/2",
    "tacticalTip": "波爾蒂芒 2027 回歸，高低起伏劇烈且多盲彎，強側風常讓車手在 T1 與 T5 鎖死衝出！主直線尾流超車順暢，中游車隊混戰激烈，P10 與最大進步獎變數大。"
  },
  {
    "round": 10,
    "id": "britain",
    "sprint": true,
    "name": "英國大獎賽",
    "enName": "British Grand Prix",
    "circuitName": "Silverstone Circuit",
    "country": "英國",
    "city": "Silverstone",
    "flag": "🇬🇧",
    "lat": 52.0786,
    "lng": -1.0169,
    "raceDateTaipei": "2027-07-04T22:00:00+08:00",
    "lengthKm": 5.891,
    "laps": 52,
    "scRate": 80,
    "poleWinRate": 30,
    "overtakingDifficulty": 2,
    "tags": [
      "衝刺賽週末",
      "極速連續彎",
      "陣雨變數"
    ],
    "climateFallback": {
      "month": "7月",
      "tempRange": "13°C ~ 22°C",
      "rainChance": "48%",
      "note": "典型英國夏季陣雨與強側風"
    },
    "defaultBrief": "銀石擁有 Maggotts-Becketts 殿堂級高速連續彎，對空力效率與輪胎支撐性要求極高，突發陣雨常讓中游車手爆冷殺入前十。",
    "svgPath": "M 127.3 17.2 L 143.7 16.1 L 146.8 17.6 L 149.2 21.3 L 152.8 36.6 L 153.8 54.6 L 157.0 61.5 L 154.2 73.0 L 158.3 82.8 L 156.5 86.2 L 148.9 91.4 L 121.8 139.6 L 118.9 142.9 L 114.5 143.9 L 110.4 142.0 L 105.9 133.7 L 93.6 119.2 L 92.3 118.8 L 88.4 121.5 L 86.1 120.3 L 82.9 115.8 L 81.7 111.2 L 105.9 79.5 L 123.1 79.5 L 137.8 69.2 L 139.4 70.6 L 141.8 77.8 L 143.4 78.4 L 145.0 77.2 L 147.2 70.8 L 147.1 64.7 L 111.7 32.2 L 107.9 30.7 L 104.5 31.8 L 102.4 40.5 L 100.3 42.1 L 97.4 41.9 L 95.1 39.2 L 100.5 26.2 L 106.9 20.3 L 110.8 18.9 L 127.3 17.2 Z",
    "startPoint": [
      127.3,
      17.2
    ],
    "poleSample": "2018–26 3/10",
    "scSample": "2017–26 8/10",
    "tacticalTip": "銀石近 10 屆安全車率高達 80%，但桿位奪冠率僅 30%！高速 Copse 與 Maggotts 彎一旦失誤衝擊極大，加上英國陣雨變數，P1 易逆轉、SC 建議押 1～2 次。"
  },
  {
    "round": 11,
    "id": "austria",
    "sprint": false,
    "name": "奧地利大獎賽",
    "enName": "Austrian Grand Prix",
    "circuitName": "Red Bull Ring",
    "country": "奧地利",
    "city": "Spielberg",
    "flag": "🇦🇹",
    "lat": 47.2197,
    "lng": 14.7647,
    "raceDateTaipei": "2027-07-11T21:00:00+08:00",
    "lengthKm": 4.318,
    "laps": 71,
    "scRate": 40,
    "poleWinRate": 70,
    "overtakingDifficulty": 2,
    "tags": [
      "短圈高速",
      "三段超車直線",
      "賽道邊界判罰"
    ],
    "climateFallback": {
      "month": "7月",
      "tempRange": "15°C ~ 25°C",
      "rainChance": "45%",
      "note": "阿爾卑斯山區午後雷雨說來就來"
    },
    "defaultBrief": "紅牛環僅 10 個彎道但高低起伏劇烈，三段直線串聯讓攻防戰火熱，且極易因賽道邊界違規在賽後出現加時判罰。",
    "svgPath": "M 153.8 130.7 L 102.8 144.0 L 73.6 101.3 L 48.7 52.7 L 19.2 21.6 L 18.6 18.6 L 31.5 16.3 L 49.5 16.1 L 113.1 26.4 L 145.9 28.5 L 148.0 32.1 L 147.0 35.9 L 141.6 43.1 L 132.4 49.6 L 120.1 52.6 L 87.6 48.0 L 81.3 49.5 L 76.7 53.5 L 74.5 59.2 L 75.6 67.0 L 88.2 89.0 L 93.6 93.4 L 101.1 93.9 L 105.0 92.3 L 117.6 79.7 L 131.0 74.8 L 202.0 73.2 L 205.3 73.2 L 211.1 76.3 L 214.8 82.4 L 221.1 103.7 L 220.3 108.2 L 205.7 116.2 L 153.8 130.7 Z",
    "startPoint": [
      153.8,
      130.7
    ],
    "poleSample": "2019–26 7/10",
    "scSample": "2017–26 4/10",
    "tacticalTip": "紅牛環僅 10 彎但三段直線超車火熱，T3 與 T4 頻傳外線擠出賽道！桿位奪冠率達 70%，但需特別留意賽道邊界 5 秒加時判罰常在賽後改寫 P10 與進步獎。"
  },
  {
    "round": 12,
    "id": "belgium",
    "sprint": false,
    "name": "比利時大獎賽",
    "enName": "Belgian Grand Prix",
    "circuitName": "Circuit de Spa-Francorchamps",
    "country": "比利時",
    "city": "Spa-Francorchamps",
    "flag": "🇧🇪",
    "lat": 50.4372,
    "lng": 5.9714,
    "raceDateTaipei": "2027-07-25T21:00:00+08:00",
    "lengthKm": 7.004,
    "laps": 44,
    "scRate": 80,
    "poleWinRate": 50,
    "overtakingDifficulty": 1,
    "tags": [
      "全年最長賽道",
      "超車天堂",
      "阿登雨戰"
    ],
    "climateFallback": {
      "month": "7月",
      "tempRange": "13°C ~ 22°C",
      "rainChance": "55%",
      "note": "阿登森林微氣候，同一圈半乾半濕常見"
    },
    "defaultBrief": "斯帕賽道長達 7 公里，上坡紅水彎接 Kemmel 直線是全年最容易超車的賽段，常見罰退車手一路狂超奪下最大進步獎。",
    "svgPath": "M 104.3 29.6 L 97.3 17.3 L 98.2 16.0 L 106.9 20.1 L 114.9 25.9 L 127.7 40.9 L 133.0 45.0 L 135.6 53.3 L 146.4 71.8 L 159.5 117.8 L 155.8 122.9 L 157.2 129.7 L 156.2 132.6 L 139.6 144.0 L 136.9 143.1 L 136.3 139.7 L 144.1 134.2 L 145.2 130.9 L 141.7 119.8 L 138.7 103.2 L 134.5 99.2 L 127.9 98.9 L 124.1 100.7 L 121.0 104.8 L 113.4 123.4 L 109.2 125.3 L 104.7 123.2 L 101.2 123.5 L 92.3 135.9 L 88.9 136.1 L 82.4 131.3 L 80.8 128.7 L 80.7 125.2 L 85.4 115.7 L 93.9 107.5 L 110.1 97.9 L 117.6 83.5 L 117.6 79.1 L 112.6 65.9 L 111.1 57.7 L 110.7 48.7 L 114.5 47.2 L 104.3 29.6 Z",
    "startPoint": [
      104.3,
      29.6
    ],
    "poleSample": "2017–26 5/10",
    "scSample": "2017–26 8/10",
    "tacticalTip": "斯帕長達 7 公里、近 10 屆安全車率 80%！Kemmel 直線超車如切菜，換引擎罰退的強隊車手幾乎是最大進步獎首選；紅水彎與 T1 La Source 為首退熱區。"
  },
  {
    "round": 13,
    "id": "hungary",
    "sprint": false,
    "name": "匈牙利大獎賽",
    "enName": "Hungarian Grand Prix",
    "circuitName": "Hungaroring",
    "country": "匈牙利",
    "city": "Budapest",
    "flag": "🇭🇺",
    "lat": 47.5789,
    "lng": 19.2486,
    "raceDateTaipei": "2027-08-01T21:00:00+08:00",
    "lengthKm": 4.381,
    "laps": 70,
    "scRate": 20,
    "poleWinRate": 40,
    "overtakingDifficulty": 4,
    "tags": [
      "無牆摩納哥",
      "高下壓力",
      "酷暑考驗"
    ],
    "climateFallback": {
      "month": "8月",
      "tempRange": "18°C ~ 30°C",
      "rainChance": "25%",
      "note": "盛夏高溫，賽道溫度常破 50°C"
    },
    "defaultBrief": "亨格羅寧彎多直線短，超車困難且進站底切效果顯著，對賽車高下壓力與引擎散熱是暑休前最嚴峻的考驗。",
    "svgPath": "M 91.7 112.4 L 64.3 90.7 L 63.5 87.8 L 66.5 85.8 L 79.3 87.4 L 86.5 91.1 L 103.7 104.8 L 107.4 105.7 L 110.3 104.3 L 112.0 99.7 L 106.4 89.2 L 106.1 85.4 L 122.0 52.5 L 129.2 42.1 L 124.6 23.5 L 124.9 19.8 L 128.7 16.2 L 134.4 17.1 L 141.0 21.8 L 152.1 33.7 L 152.6 36.1 L 150.6 39.7 L 155.3 55.5 L 167.2 58.8 L 169.5 61.0 L 168.2 81.0 L 175.7 94.3 L 176.2 100.3 L 149.0 131.3 L 146.8 130.9 L 132.8 117.0 L 129.8 115.9 L 127.5 116.7 L 125.8 119.3 L 126.3 122.6 L 139.3 133.6 L 140.3 135.9 L 139.3 141.2 L 135.5 143.8 L 129.1 142.2 L 91.7 112.4 Z",
    "startPoint": [
      91.7,
      112.4
    ],
    "poleSample": "2017–26 4/10",
    "scSample": "2017–26 2/10",
    "tacticalTip": "亨格羅寧超車難度極高、近 10 屆安全車率僅 20%，SC 可大膽押 0 次！排位與進站底切主宰名次，盛夏酷暑考驗引擎散熱，P1–P3 與最高積分車隊看高下壓力強隊。"
  },
  {
    "round": 14,
    "id": "italy",
    "sprint": true,
    "name": "義大利大獎賽",
    "enName": "Italian Grand Prix",
    "circuitName": "Autodromo Nazionale Monza",
    "country": "義大利",
    "city": "Monza",
    "flag": "🇮🇹",
    "lat": 45.6156,
    "lng": 9.2811,
    "raceDateTaipei": "2027-09-05T21:00:00+08:00",
    "lengthKm": 5.793,
    "laps": 53,
    "scRate": 50,
    "poleWinRate": 30,
    "overtakingDifficulty": 2,
    "tags": [
      "衝刺賽週末",
      "速度殿堂",
      "超低風阻"
    ],
    "climateFallback": {
      "month": "9月",
      "tempRange": "16°C ~ 26°C",
      "rainChance": "22%",
      "note": "初秋晴朗舒適，偶有雷陣雨"
    },
    "defaultBrief": "蒙札「速度殿堂」全油門比例超過 80%，各隊換上極低風阻尾翼，尾流攻防與 T1 減速彎首圈擦碰是關鍵看點。",
    "svgPath": "M 85.3 97.3 L 88.5 61.4 L 91.1 59.9 L 89.4 52.2 L 90.0 41.7 L 93.9 32.8 L 98.1 29.1 L 105.6 26.0 L 131.7 23.8 L 133.2 21.4 L 149.9 16.2 L 154.3 17.1 L 155.7 20.0 L 156.7 35.4 L 135.9 47.4 L 106.7 73.2 L 106.6 78.5 L 102.6 84.3 L 95.6 142.4 L 92.2 144.0 L 88.5 142.9 L 85.3 139.9 L 83.5 135.1 L 83.0 119.6 L 85.3 97.3 Z",
    "startPoint": [
      85.3,
      97.3
    ],
    "poleSample": "2017–26 3/10",
    "scSample": "2017–26 5/10",
    "tacticalTip": "蒙札桿位奪冠率僅 30%，尾流戰讓 P1 充滿逆轉戲碼！T1 第一減速彎是全年最著名首圈連環撞熱點（首退高發），低風阻極速強隊在最速單圈與超車王佔盡優勢。"
  },
  {
    "round": 15,
    "id": "madrid",
    "sprint": false,
    "name": "西班牙馬德里大獎賽",
    "enName": "Spanish Grand Prix",
    "circuitName": "Circuito de Madring",
    "country": "西班牙",
    "city": "Madrid",
    "flag": "🇪🇸",
    "lat": 40.4656,
    "lng": -3.6164,
    "raceDateTaipei": "2027-09-12T21:00:00+08:00",
    "lengthKm": 5.474,
    "laps": 57,
    "scRate": 0,
    "poleWinRate": 0,
    "overtakingDifficulty": 3,
    "tags": [
      "新世代半街道",
      "大角度傾斜彎",
      "變數極高"
    ],
    "climateFallback": {
      "month": "9月",
      "tempRange": "16°C ~ 28°C",
      "rainChance": "15%",
      "note": "馬德里內陸乾燥少雨，日夜溫差大"
    },
    "defaultBrief": "馬德里 Madring 賽道結合高速區段與大角度傾斜彎，路面抓地力演進快且變數高，極易出現安全車與退賽驚喜。",
    "svgPath": "M 130.6 137.0 L 117.4 139.3 L 116.1 143.2 L 111.5 144.0 L 106.7 142.7 L 86.6 110.6 L 84.6 96.8 L 88.2 86.1 L 86.9 85.0 L 87.8 82.7 L 86.7 77.8 L 80.3 62.6 L 83.2 57.8 L 80.5 52.3 L 80.3 43.7 L 80.5 40.7 L 86.2 34.6 L 83.0 23.1 L 84.1 19.0 L 87.6 16.3 L 92.3 16.1 L 98.3 21.7 L 97.6 29.5 L 84.4 48.6 L 94.3 58.3 L 95.0 69.1 L 97.0 72.7 L 102.2 75.9 L 111.8 75.9 L 115.9 74.0 L 124.0 86.9 L 127.0 88.1 L 135.3 87.4 L 138.1 88.4 L 140.7 91.8 L 144.6 112.4 L 155.6 110.9 L 159.6 128.7 L 158.6 131.9 L 130.6 137.0 Z",
    "startPoint": [
      130.6,
      137.0
    ],
    "poleSample": "2026首戰 0/1",
    "scSample": "2026首戰 0/1",
    "tacticalTip": "馬德里 Madring 半街道賽僅 2026 首戰 1 場樣本，路面抓地力演進快且含大角度傾斜彎！排位變數與進站時機極具破壞力，P10 靶心區與進步獎建議留意中游黑馬。"
  },
  {
    "round": 16,
    "id": "azerbaijan",
    "sprint": false,
    "name": "亞塞拜然大獎賽",
    "enName": "Azerbaijan Grand Prix",
    "circuitName": "Baku City Circuit",
    "country": "亞塞拜然",
    "city": "Baku",
    "flag": "🇦🇿",
    "lat": 40.3725,
    "lng": 49.8533,
    "raceDateTaipei": "2027-09-26T19:00:00+08:00",
    "lengthKm": 6.003,
    "laps": 51,
    "scRate": 60,
    "poleWinRate": 40,
    "overtakingDifficulty": 2,
    "tags": [
      "混亂製造機",
      "2.2公里大直線",
      "城堡窄彎"
    ],
    "climateFallback": {
      "month": "9月",
      "tempRange": "19°C ~ 26°C",
      "rainChance": "15%",
      "note": "裡海強風陣陣，賽道溫度適中"
    },
    "defaultBrief": "巴庫擁有狹窄古城城堡彎與 2.2 公里極速直線，桿位奪冠率不到四成，尾聲經常爆發安全車與紅旗大洗牌。",
    "svgPath": "M 193.0 48.5 L 205.8 43.1 L 206.9 41.0 L 196.2 16.5 L 194.8 16.0 L 167.7 26.6 L 129.9 43.8 L 128.1 46.5 L 134.5 63.5 L 121.3 69.2 L 112.0 75.0 L 110.5 76.8 L 111.1 82.0 L 86.0 101.3 L 84.1 100.3 L 79.1 85.8 L 71.2 84.5 L 68.6 79.0 L 47.7 87.6 L 38.5 93.4 L 33.2 110.3 L 34.4 131.1 L 57.6 143.1 L 61.1 143.7 L 69.6 128.4 L 83.7 115.6 L 87.5 101.4 L 109.5 84.7 L 193.0 48.5 Z",
    "startPoint": [
      193.0,
      48.5
    ],
    "poleSample": "2016–26 4/10",
    "scSample": "2016–26 6/10",
    "tacticalTip": "巴庫桿位奪冠率僅 40%、安全車率 60%，是全年頭號混亂製造機！2.2 公里大直線尾流狂超加上古城城堡窄彎零容錯，尾聲常爆冷洗牌，SC 與退賽數宜偏高預估。"
  },
  {
    "round": 17,
    "id": "turkey",
    "sprint": false,
    "name": "土耳其大獎賽",
    "enName": "Turkish Grand Prix",
    "circuitName": "Intercity Istanbul Park",
    "country": "土耳其",
    "city": "Istanbul",
    "flag": "🇹🇷",
    "lat": 40.9517,
    "lng": 29.405,
    "raceDateTaipei": "2027-10-03T20:00:00+08:00",
    "lengthKm": 5.338,
    "laps": 58,
    "scRate": 22,
    "poleWinRate": 67,
    "overtakingDifficulty": 2,
    "tags": [
      "2027回歸",
      "傳奇T8四重彎",
      "逆時針高速"
    ],
    "climateFallback": {
      "month": "10月",
      "tempRange": "13°C ~ 21°C",
      "rainChance": "35%",
      "note": "初秋涼爽，偶有濕滑陣雨"
    },
    "defaultBrief": "伊斯坦堡公園 2027 經典回歸！逆時針佈局加上傳奇的 T8 四重高速左彎對右前輪負荷極端，濕地抓地力極低常演變為經典混戰。",
    "svgPath": "M 98.5 135.9 L 122.8 130.1 L 123.6 128.5 L 121.0 115.7 L 123.7 108.7 L 127.0 105.4 L 142.6 98.2 L 169.1 95.6 L 171.2 93.5 L 172.7 88.8 L 171.9 79.9 L 173.0 78.9 L 183.7 79.5 L 186.9 77.7 L 186.0 69.8 L 183.7 67.2 L 147.1 48.6 L 143.9 45.1 L 145.5 41.0 L 151.2 38.5 L 180.9 44.4 L 189.6 40.0 L 192.8 29.9 L 189.4 23.6 L 183.1 17.0 L 175.1 16.5 L 125.9 31.8 L 125.1 34.6 L 128.0 39.6 L 128.0 42.3 L 113.2 88.1 L 111.3 90.5 L 108.4 93.2 L 47.4 126.9 L 48.7 131.5 L 54.0 131.7 L 55.6 133.0 L 54.3 141.8 L 55.5 144.0 L 98.5 135.9 Z",
    "startPoint": [
      98.5,
      135.9
    ],
    "poleSample": "2005–21 6/9",
    "scSample": "2005–21 2/9",
    "tacticalTip": "伊斯坦堡公園 2027 回歸，傳奇 T8 四重高速左彎極度折磨右前輪！逆時針佈局加上 T12 髮夾彎重煞超車點多，桿位奪冠率 67%，但若遇濕滑路面常演變成經典大亂鬥。"
  },
  {
    "round": 18,
    "id": "singapore",
    "sprint": false,
    "name": "新加坡大獎賽",
    "enName": "Singapore Grand Prix",
    "circuitName": "Marina Bay Street Circuit",
    "country": "新加坡",
    "city": "Singapore",
    "flag": "🇸🇬",
    "lat": 1.2914,
    "lng": 103.864,
    "raceDateTaipei": "2027-10-10T20:00:00+08:00",
    "lengthKm": 4.94,
    "laps": 62,
    "scRate": 60,
    "poleWinRate": 70,
    "overtakingDifficulty": 4,
    "tags": [
      "夜戰體能極限",
      "安全車之王",
      "高濕酷熱"
    ],
    "climateFallback": {
      "month": "10月",
      "tempRange": "26°C ~ 31°C",
      "rainChance": "50%",
      "note": "赤道高溫高濕，隨時可能降下豪雨"
    },
    "defaultBrief": "濱海灣夜戰是全年體能消耗最極端的街道賽，歷史安全車出動率逼近九成，煞車與冷卻系統可靠性是完賽關鍵。",
    "svgPath": "M 214.4 64.7 L 218.8 98.6 L 210.7 111.3 L 173.1 108.0 L 170.3 105.8 L 168.8 98.2 L 109.9 95.1 L 101.8 93.6 L 98.3 91.9 L 77.3 73.7 L 74.1 73.8 L 71.9 75.5 L 69.4 83.2 L 57.8 141.7 L 55.9 143.7 L 53.4 144.0 L 48.3 136.8 L 34.9 124.4 L 33.7 120.4 L 34.6 114.4 L 27.8 111.3 L 21.7 105.5 L 21.2 101.0 L 47.3 54.5 L 52.9 51.4 L 58.4 55.0 L 71.1 68.3 L 73.2 68.7 L 85.7 45.9 L 88.2 43.6 L 133.0 68.2 L 187.2 71.9 L 191.7 70.3 L 195.2 66.4 L 195.1 58.6 L 186.9 31.6 L 187.6 20.8 L 190.7 16.1 L 193.5 16.4 L 196.5 20.2 L 201.1 22.9 L 207.1 23.3 L 209.7 25.2 L 214.4 64.7 Z",
    "startPoint": [
      214.4,
      64.7
    ],
    "poleSample": "2015–26 7/10",
    "scSample": "2015–26 6/10",
    "tacticalTip": "濱海灣夜戰桿位奪冠率 70%、安全車率 60%，超車極難且體能消耗到極限！中後段專注力下滑常在牆邊擦撞引發 SC 與首退，P1 鎖定桿位、SC 建議至少押 1 次。"
  },
  {
    "round": 19,
    "id": "usa_austin",
    "sprint": false,
    "name": "美國大獎賽",
    "enName": "United States Grand Prix",
    "circuitName": "Circuit of the Americas",
    "country": "美國",
    "city": "Austin",
    "flag": "🇺🇸",
    "lat": 30.1328,
    "lng": -97.6411,
    "raceDateTaipei": "2027-10-25T03:00:00+08:00",
    "lengthKm": 5.513,
    "laps": 56,
    "scRate": 20,
    "poleWinRate": 60,
    "overtakingDifficulty": 2,
    "tags": [
      "上坡盲彎T1",
      "多線路超車",
      "顛簸路面"
    ],
    "climateFallback": {
      "month": "10月",
      "tempRange": "16°C ~ 28°C",
      "rainChance": "22%",
      "note": "德州秋季晴朗，偶有強風"
    },
    "defaultBrief": "COTA 集結各類經典彎道，寬闊的 T1 上坡髮夾彎與長背直線提供多種超車路線，輪胎策略與雙車協防十分關鍵。",
    "svgPath": "M 57.7 117.7 L 76.5 132.7 L 88.4 139.5 L 89.5 137.4 L 83.3 118.5 L 84.2 111.9 L 87.4 107.2 L 106.4 95.2 L 112.8 84.2 L 120.9 79.8 L 124.1 69.4 L 127.8 64.7 L 132.9 61.8 L 136.8 61.5 L 151.3 67.3 L 156.8 63.6 L 161.8 57.7 L 165.4 55.9 L 169.9 57.1 L 174.3 62.0 L 195.8 57.2 L 222.3 25.6 L 223.8 21.3 L 221.4 20.4 L 185.3 31.4 L 150.3 39.0 L 91.3 46.9 L 90.7 48.2 L 100.7 61.4 L 103.9 68.6 L 101.9 70.1 L 94.5 69.8 L 89.8 61.8 L 85.3 57.2 L 78.8 56.8 L 78.4 58.9 L 88.9 77.6 L 89.1 80.7 L 85.8 89.1 L 76.8 93.6 L 70.0 93.5 L 62.3 89.7 L 48.8 71.3 L 46.1 70.0 L 18.1 81.5 L 16.0 84.1 L 17.4 85.9 L 57.7 117.7 Z",
    "startPoint": [
      57.7,
      117.7
    ],
    "poleSample": "2016–26 6/10",
    "scSample": "2016–26 2/10",
    "tacticalTip": "COTA 近 10 屆安全車率僅 20%（SC 可偏低抓 0～1 次），但 T1 上坡盲彎首圈極易多車夾擊爆首退！多線路超車空間大，輪胎策略與雙車協防決定最高積分車隊。"
  },
  {
    "round": 20,
    "id": "mexico",
    "sprint": false,
    "name": "墨西哥城大獎賽",
    "enName": "Mexico City Grand Prix",
    "circuitName": "Autódromo Hermanos Rodríguez",
    "country": "墨西哥",
    "city": "Mexico City",
    "flag": "🇲🇽",
    "lat": 19.4042,
    "lng": -99.0907,
    "raceDateTaipei": "2027-11-01T04:00:00+08:00",
    "lengthKm": 4.304,
    "laps": 71,
    "scRate": 50,
    "poleWinRate": 40,
    "overtakingDifficulty": 3,
    "tags": [
      "海拔2200m",
      "散熱嚴峻",
      "超長起跑尾流"
    ],
    "climateFallback": {
      "month": "11月",
      "tempRange": "11°C ~ 23°C",
      "rainChance": "18%",
      "note": "高海拔乾燥日照強，煞車與引擎易過熱"
    },
    "defaultBrief": "高海拔稀薄空氣讓下壓力驟減且散熱吃緊，起跑後長達 800 公尺的直線常讓第二排車手靠尾流反超奪得 T1 領先。",
    "svgPath": "M 63.7 18.5 L 163.0 31.4 L 204.0 38.5 L 203.3 48.9 L 208.7 52.8 L 206.9 63.1 L 203.3 71.4 L 188.4 96.8 L 169.3 126.9 L 169.4 129.0 L 175.8 133.5 L 175.5 135.0 L 164.6 143.4 L 162.7 144.0 L 160.1 142.6 L 164.3 103.5 L 153.7 94.7 L 148.8 86.0 L 145.2 84.1 L 126.9 81.0 L 120.8 69.3 L 102.4 59.7 L 55.6 52.2 L 52.3 30.6 L 50.3 30.3 L 45.9 34.5 L 31.9 31.1 L 31.8 27.5 L 34.1 22.6 L 41.0 16.8 L 46.1 16.0 L 63.7 18.5 Z",
    "startPoint": [
      63.7,
      18.5
    ],
    "poleSample": "2016–26 4/10",
    "scSample": "2016–26 5/10",
    "tacticalTip": "墨西哥海拔 2200 公尺空氣稀薄，起跑後 800 公尺尾流常讓第 2～3 位在 T1 反超（桿位奪冠率僅 40%）！煞車與引擎極易過熱退賽，退賽總數可適度調高。"
  },
  {
    "round": 21,
    "id": "brazil",
    "sprint": true,
    "name": "聖保羅大獎賽",
    "enName": "São Paulo Grand Prix",
    "circuitName": "Autódromo José Carlos Pace",
    "country": "巴西",
    "city": "São Paulo",
    "flag": "🇧🇷",
    "lat": -23.7036,
    "lng": -46.6997,
    "raceDateTaipei": "2027-11-08T01:00:00+08:00",
    "lengthKm": 4.309,
    "laps": 71,
    "scRate": 80,
    "poleWinRate": 70,
    "overtakingDifficulty": 1,
    "tags": [
      "衝刺賽週末",
      "雨戰奇蹟地",
      "逆時針超車大戲"
    ],
    "climateFallback": {
      "month": "11月",
      "tempRange": "17°C ~ 26°C",
      "rainChance": "58%",
      "note": "南半球春末暴雨頻繁，極易出現雨戰"
    },
    "defaultBrief": "英特拉格斯高低落差大且天氣瞬息萬變，是 F1 最容易誕生逆轉與雨戰神話的賽道，最大進步獎與意外頒獎台層出不窮。",
    "svgPath": "M 87.4 107.9 L 95.3 138.5 L 98.7 143.5 L 102.6 143.7 L 108.6 138.2 L 110.8 137.8 L 120.8 142.1 L 128.8 141.7 L 135.6 137.8 L 139.9 132.1 L 160.2 56.5 L 159.2 51.5 L 144.4 47.8 L 135.4 50.7 L 108.1 86.6 L 104.1 89.2 L 97.5 89.0 L 91.2 85.7 L 87.1 70.8 L 87.0 66.7 L 88.8 64.1 L 91.4 64.0 L 99.0 67.8 L 102.8 65.9 L 104.1 63.3 L 102.3 57.9 L 94.1 48.8 L 91.8 38.9 L 93.0 35.8 L 96.2 35.9 L 107.1 47.3 L 112.3 48.6 L 118.0 47.7 L 122.9 43.6 L 134.5 25.1 L 134.1 21.7 L 131.2 19.9 L 119.6 16.0 L 108.2 18.0 L 96.1 23.5 L 88.9 30.7 L 84.4 46.2 L 79.6 71.2 L 87.4 107.9 Z",
    "startPoint": [
      87.4,
      107.9
    ],
    "poleSample": "2016–26 7/10",
    "scSample": "2016–26 8/10",
    "tacticalTip": "英特拉格斯近 10 屆安全車率 80%、超車難度最低，加上衝刺賽與南半球暴雨風險，是最大進步獎與意外頒獎台的溫床！SC 建議押 1～2 次，P10 亂鬥變數極大。"
  },
  {
    "round": 22,
    "id": "las_vegas",
    "sprint": false,
    "name": "拉斯維加斯大獎賽",
    "enName": "Las Vegas Grand Prix",
    "circuitName": "Las Vegas Strip Circuit",
    "country": "美國",
    "city": "Las Vegas",
    "flag": "🇺🇸",
    "lat": 36.1147,
    "lng": -115.1728,
    "raceDateTaipei": "2027-11-21T14:00:00+08:00",
    "lengthKm": 6.201,
    "laps": 50,
    "scRate": 50,
    "poleWinRate": 50,
    "overtakingDifficulty": 1,
    "tags": [
      "低溫夜賽",
      "賭城大道極速",
      "尾流拉鋸"
    ],
    "climateFallback": {
      "month": "11月",
      "tempRange": "8°C ~ 16°C",
      "rainChance": "8%",
      "note": "沙漠深夜極寒，輪胎極難升溫"
    },
    "defaultBrief": "拉斯維加斯大道提供接近蒙札的極速與超長尾流區，低溫讓輪胎容易顆粒化，直道速度強且暖胎快的賽車佔盡優勢。",
    "svgPath": "M 152.0 129.6 L 156.9 123.8 L 155.8 121.1 L 150.7 120.8 L 144.9 125.3 L 141.8 125.7 L 137.8 123.6 L 135.5 119.5 L 135.0 63.3 L 136.1 62.0 L 151.1 62.2 L 155.7 59.1 L 158.4 51.7 L 154.7 47.6 L 157.2 40.5 L 128.2 37.9 L 123.5 34.3 L 116.0 20.2 L 103.8 16.1 L 88.5 45.6 L 84.2 61.2 L 82.7 76.0 L 81.6 139.3 L 90.7 143.8 L 130.5 143.8 L 141.6 141.2 L 152.0 129.6 Z",
    "startPoint": [
      152.0,
      129.6
    ],
    "poleSample": "2023–26 2/4",
    "scSample": "2023–26 2/4",
    "tacticalTip": "賭城大道低溫夜賽輪胎極難升溫，T1 與 T14 減速彎鎖死頻傳！超長直線尾流拉鋸讓前段名次互換頻繁，暖胎快且直道極速高的車隊在 P1–P3 與 FL 具備明顯優勢。"
  },
  {
    "round": 23,
    "id": "qatar",
    "sprint": true,
    "name": "卡達大獎賽",
    "enName": "Qatar Grand Prix",
    "circuitName": "Lusail International Circuit",
    "country": "卡達",
    "city": "Lusail",
    "flag": "🇶🇦",
    "lat": 25.49,
    "lng": 51.4542,
    "raceDateTaipei": "2027-12-06T00:00:00+08:00",
    "lengthKm": 5.419,
    "laps": 57,
    "scRate": 60,
    "poleWinRate": 40,
    "overtakingDifficulty": 3,
    "tags": [
      "衝刺賽週末",
      "中高速流暢彎",
      "沙漠夜賽"
    ],
    "climateFallback": {
      "month": "12月",
      "tempRange": "17°C ~ 24°C",
      "rainChance": "5%",
      "note": "冬季沙漠夜晚涼爽舒適"
    },
    "defaultBrief": "羅賽爾幾乎全為中高速流暢彎，對左前輪側向負荷極大且路肩尖銳，賽車高速穩定性與輪胎管理決定勝負。",
    "svgPath": "M 84.8 93.5 L 66.1 59.4 L 66.0 55.7 L 67.7 53.3 L 71.2 52.0 L 86.3 60.5 L 91.3 60.3 L 93.7 57.2 L 93.6 44.0 L 94.9 39.7 L 115.0 17.4 L 119.2 16.0 L 127.7 22.6 L 128.6 26.7 L 115.0 42.8 L 115.3 46.6 L 118.3 47.0 L 141.1 37.9 L 145.7 38.6 L 147.8 42.7 L 146.5 46.6 L 139.3 55.3 L 135.6 65.7 L 120.9 70.0 L 119.0 71.4 L 118.6 75.5 L 125.8 82.3 L 137.0 86.5 L 164.7 84.8 L 169.6 88.8 L 174.2 99.3 L 166.5 113.0 L 164.4 114.4 L 140.3 110.4 L 136.0 111.7 L 120.4 141.5 L 115.9 144.0 L 111.5 142.0 L 84.8 93.5 Z",
    "startPoint": [
      84.8,
      93.5
    ],
    "poleSample": "2021–26 2/5",
    "scSample": "2021–26 3/5",
    "tacticalTip": "羅賽爾全程中高速流暢彎加上尖銳路肩，左前輪負荷極端且安全車率達 60%！衝刺賽週末調校時間短，爆胎與路肩損傷風險高，退賽總數與 SC 建議維持中高預估。"
  },
  {
    "round": 24,
    "id": "abu_dhabi",
    "sprint": true,
    "name": "阿布達比大獎賽",
    "enName": "Abu Dhabi Grand Prix",
    "circuitName": "Yas Marina Circuit",
    "country": "阿聯酋",
    "city": "Yas Island",
    "flag": "🇦🇪",
    "lat": 24.4672,
    "lng": 54.6031,
    "raceDateTaipei": "2027-12-12T21:00:00+08:00",
    "lengthKm": 5.281,
    "laps": 58,
    "scRate": 30,
    "poleWinRate": 90,
    "overtakingDifficulty": 3,
    "tags": [
      "封關決戰",
      "衝刺賽週末",
      "黃昏轉夜賽"
    ],
    "climateFallback": {
      "month": "12月",
      "tempRange": "19°C ~ 26°C",
      "rainChance": "4%",
      "note": "溫暖乾燥的黃昏至夜間決戰"
    },
    "defaultBrief": "亞斯碼頭 2027 收官戰首度搭配衝刺賽週末！賽道溫度隨太陽西下持續下降，桿位優勢顯著，第三計時段飯店低速彎考驗牽引力。",
    "svgPath": "M 119.3 87.7 L 137.1 85.3 L 139.3 82.2 L 135.0 66.8 L 125.0 62.1 L 121.6 57.4 L 123.9 39.8 L 121.2 18.4 L 118.4 16.0 L 116.0 18.1 L 90.1 99.9 L 94.6 100.0 L 98.1 110.4 L 101.0 115.1 L 123.2 133.6 L 144.1 144.0 L 148.1 143.0 L 150.0 139.0 L 149.2 135.5 L 146.7 133.1 L 129.0 131.0 L 120.3 125.3 L 118.3 116.0 L 126.5 113.6 L 127.0 106.6 L 126.1 105.2 L 122.1 104.5 L 108.0 106.5 L 103.4 104.7 L 98.1 95.3 L 98.4 90.9 L 119.3 87.7 Z",
    "startPoint": [
      119.3,
      87.7
    ],
    "poleSample": "2017–26 9/10",
    "scSample": "2017–26 3/10",
    "tacticalTip": "亞斯碼頭近 10 屆桿位奪冠率高達 90% (9/10) 且安全車率僅 30%，收官戰實力格局最清晰！P1 強烈建議鎖定桿位，2027 首度加入衝刺賽更利於觀察長距離真實節奏。"
  }
];

export function formatRoundId(roundNumber) {
  return `round_${String(roundNumber).padStart(2, '0')}`;
}
