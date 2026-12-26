export const SEASON_YEAR = 2027;

export const AVATAR_COLORS = [
  { id: 'red', hex: '#dc2626', label: '競速紅' },
  { id: 'blue', hex: '#2563eb', label: '海灣藍' },
  { id: 'emerald', hex: '#059669', label: '賽道綠' },
  { id: 'amber', hex: '#d97706', label: '木瓜橘' },
  { id: 'violet', hex: '#7c3aed', label: '紫圈紫' },
  { id: 'pink', hex: '#db2777', label: '粉紅豹' },
  { id: 'cyan', hex: '#0891b2', label: '蒂芬妮' },
  { id: 'slate', hex: '#374151', label: '碳纖黑' }
];

export const ANIMAL_AVATARS = [
  '🦫', '🐕', '🐱', '🦊', '🐼', '🐨', '🦁', '🐯',
  '🐧', '🦉', '🐸', '🐙', '🦖', '🦄', '🐳', '🦥',
  '🦝', '🐹', '🐰', '🦈'
];

export const FOOD_AVATARS = [
  '🧋', '🍕', '🍔', '🍟', '🌮', '🍣', '🍜', '🥟',
  '🥑', '🍓', '🍩', '🧁', '🥐', '🍉', '🍿', '🍦',
  '🧀', '🍗', '🥨', '🍙'
];

const NICKNAME_ADJECTIVES = [
  '狂飆的', '不進站的', '開DRS的', '換軟胎的', '搶桿位的',
  '煞車很晚的', '超車王', '神預測的', '愛吃宵夜的', '穩健的',
  '爆冷的', '衝線的', '吃尾流的', '零失誤的', '專猜SC的', '壓路肩的'
];

const NICKNAME_NOUNS = [
  '水豚', '柴犬', '企鵝', '酪梨', '珍奶', '披薩', '漢堡', '壽司',
  '恐龍', '浣熊', '無尾熊', '拉麵', '可頌', '狐狸', '熊貓', '章魚',
  '起司', '飯糰', '甜甜圈', '樹懶'
];

export function generateRandomNickname() {
  const adj = NICKNAME_ADJECTIVES[Math.floor(Math.random() * NICKNAME_ADJECTIVES.length)];
  const noun = NICKNAME_NOUNS[Math.floor(Math.random() * NICKNAME_NOUNS.length)];
  return `${adj}${noun}`;
}

// 內部成員 ID 維持相容（避免破壞既有 Firestore / localStorage 結構），顯示一律讀取 nickname 與 avatar
export const FAMILY_MEMBERS = [
  {
    id: 'dad',
    nickname: '匿名水豚',
    avatarType: 'icon',
    avatarIcon: '🦫',
    avatarImage: '',
    color: '#dc2626'
  },
  {
    id: 'mom',
    nickname: '匿名柴犬',
    avatarType: 'icon',
    avatarIcon: '🐕',
    avatarImage: '',
    color: '#2563eb'
  },
  {
    id: 'bro',
    nickname: '匿名珍珠奶茶',
    avatarType: 'icon',
    avatarIcon: '🧋',
    avatarImage: '',
    color: '#059669'
  },
  {
    id: 'lilbro',
    nickname: '匿名起司披薩',
    avatarType: 'icon',
    avatarIcon: '🍕',
    avatarImage: '',
    color: '#d97706'
  }
];

export const MEMBER_IDS = FAMILY_MEMBERS.map((m) => m.id);

export const EMPTY_PREDICTION = {
  p1: '',
  p2: '',
  p3: '',
  p10: '',
  mover: '',
  topTeam: '',
  fl: '',
  dnf1: '',
  sc: '',
  dnfTotal: '',
  locked: false,
  updatedBy: ''
};

/**
 * 標準化成員物件（相容舊資料或雲端缺少欄位的成員資料）
 */
export function normalizeMembers(rawMembers) {
  const list = Array.isArray(rawMembers) && rawMembers.length ? rawMembers : FAMILY_MEMBERS;
  const byId = new Map(list.map((m) => [m.id, m]));

  return FAMILY_MEMBERS.map((def) => {
    const incoming = byId.get(def.id) || {};
    const legacyFixedNames = new Set(['爸爸', '媽媽', '哥哥', '弟弟']);
    const rawNick = typeof incoming.nickname === 'string' && incoming.nickname.trim()
      ? incoming.nickname.trim()
      : (incoming.name && !legacyFixedNames.has(incoming.name) ? incoming.name : def.nickname);

    const avatarImage = typeof incoming.avatarImage === 'string' ? incoming.avatarImage : '';
    const avatarType = incoming.avatarType === 'image' && avatarImage ? 'image' : 'icon';
    const legacyEmojis = new Set(['👨', '👩', '👦', '👶']);
    const avatarIcon = incoming.avatarIcon && !legacyEmojis.has(incoming.avatarIcon)
      ? incoming.avatarIcon
      : def.avatarIcon;

    return {
      id: def.id,
      nickname: rawNick,
      avatarType,
      avatarIcon,
      avatarImage,
      color: incoming.color || def.color
    };
  });
}

function escapeHtmlAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * 統一繪製圓形頭像（支援自訂大頭照或動物／食物圖示徽章）
 */
export function renderAvatarHtml(member, size = 'md') {
  const sizeMap = {
    sm: { box: 'w-9 h-9', text: 'text-lg' },
    md: { box: 'w-11 h-11', text: 'text-2xl' },
    lg: { box: 'w-16 h-16', text: 'text-3xl' }
  };
  const cfg = sizeMap[size] || sizeMap.md;
  const color = member?.color || '#dc2626';
  const nick = escapeHtmlAttr(member?.nickname || '匿名車手');

  if (member?.avatarType === 'image' && member?.avatarImage) {
    return `
      <div class="${cfg.box} rounded-full overflow-hidden shrink-0 shadow-sm border-2 bg-gray-100" style="border-color: ${color};">
        <img src="${member.avatarImage}" alt="${nick}" class="w-full h-full object-cover" />
      </div>
    `;
  }

  return `
    <div class="${cfg.box} rounded-full flex items-center justify-center ${cfg.text} shrink-0 shadow-inner border-2 select-none"
      style="background-color: ${color}1f; border-color: ${color}66;" title="${nick}">
      ${member?.avatarIcon || '🦫'}
    </div>
  `;
}

/**
 * 將使用者上傳圖片自動置中裁切為 160x160 正方形並壓縮為 <= 30KB 的輕量 Data URL
 * （直接存入 Firestore config/meta，不依賴 Firebase Storage）
 */
export async function compressAvatarFile(file, maxBytes = 30 * 1024) {
  if (!file || !file.type.startsWith('image/')) {
    throw new Error('請選擇有效的圖片檔案（JPG / PNG / WebP / HEIC）');
  }

  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('讀取圖片檔案失敗'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('無法解析圖片內容，請改選 JPG 或 PNG 格式'));
    image.src = dataUrl;
  });

  const targetSize = 160;
  const canvas = document.createElement('canvas');
  canvas.width = targetSize;
  canvas.height = targetSize;
  const ctx = canvas.getContext('2d');

  // 置中裁切正方形
  const side = Math.min(img.width, img.height);
  const sx = (img.width - side) / 2;
  const sy = (img.height - side) / 2;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, targetSize, targetSize);
  ctx.drawImage(img, sx, sy, side, side, 0, 0, targetSize, targetSize);

  const formats = ['image/webp', 'image/jpeg'];
  const qualities = [0.82, 0.72, 0.62, 0.5, 0.38, 0.28];

  for (const mime of formats) {
    for (const q of qualities) {
      const encoded = canvas.toDataURL(mime, q);
      // 檢查瀏覽器是否真的支援該格式（若不支援 webp 會回退 png）
      if (mime === 'image/webp' && !encoded.startsWith('data:image/webp')) {
        break;
      }
      const byteLength = encoded.length;
      if (byteLength <= maxBytes) {
        return {
          dataUrl: encoded,
          sizeKB: Number((byteLength / 1024).toFixed(1)),
          mime
        };
      }
    }
  }

  // 極端複雜圖片保底壓縮
  const fallback = canvas.toDataURL('image/jpeg', 0.22);
  return {
    dataUrl: fallback,
    sizeKB: Number((fallback.length / 1024).toFixed(1)),
    mime: 'image/jpeg'
  };
}
