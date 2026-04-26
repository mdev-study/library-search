const API_KEY = import.meta.env.VITE_CALIL_API_KEY;

const PREFS = [
  '北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県',
  '茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県',
  '新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県', '岐阜県',
  '静岡県', '愛知県', '三重県', '滋賀県', '京都府', '大阪府', '兵庫県',
  '奈良県', '和歌山県', '鳥取県', '島根県', '岡山県', '広島県', '山口県',
  '徳島県', '香川県', '愛媛県', '高知県', '福岡県', '佐賀県', '長崎県',
  '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県'
];

function jsonp(url) {
  return new Promise((resolve, reject) => {
    const cbName = `calil_${Date.now()}`;
    window[cbName] = (data) => {
      delete window[cbName];
      script.remove();
      resolve(data);
    };
    const script = document.createElement('script');
    script.src = `${url}&callback=${cbName}`;
    script.onerror = () => reject(new Error('API接続に失敗しました'));
    document.head.appendChild(script);
  });
}

async function searchLibraries(pref, city) {
  let url = `https://api.calil.jp/library?appkey=${API_KEY}&pref=${encodeURIComponent(pref)}&format=json&limit=50`;
  if (city) url += `&city=${encodeURIComponent(city)}`;
  return jsonp(url);
}

function renderResults(libraries) {
  const results = document.getElementById('results');
  if (!libraries || libraries.length === 0) {
    results.innerHTML = '<p class="empty">図書館が見つかりませんでした</p>';
    return;
  }
  results.innerHTML = libraries.map(lib => `
    <div class="library-card">
      <div class="library-header">
        <h3>${lib.formal || lib.short}</h3>
        <span class="category">${lib.category === 'U' ? '大学図書館' : '公共図書館'}</span>
      </div>
      ${lib.address ? `<p class="address">📍 ${lib.address}</p>` : ''}
      ${lib.tel ? `<p class="tel">📞 ${lib.tel}</p>` : ''}
      ${lib.url_pc ? `<a class="link" href="${lib.url_pc}" target="_blank" rel="noopener noreferrer">ウェブサイトを開く →</a>` : ''}
    </div>
  `).join('');
}

// 都道府県ドロップダウンを生成
const prefSelect = document.getElementById('pref');
PREFS.forEach(p => {
  const opt = document.createElement('option');
  opt.value = p;
  opt.textContent = p;
  prefSelect.appendChild(opt);
});

document.getElementById('search-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const pref = prefSelect.value;
  const city = document.getElementById('city').value.trim();
  const status = document.getElementById('status');
  const results = document.getElementById('results');

  status.innerHTML = '<p class="loading">検索中...</p>';
  results.innerHTML = '';

  try {
    const libraries = await searchLibraries(pref, city);
    status.innerHTML = `<p class="count">${libraries.length} 件の図書館が見つかりました</p>`;
    renderResults(libraries);
  } catch (err) {
    status.innerHTML = `<p class="error">エラー: ${err.message}</p>`;
    results.innerHTML = '';
  }
});
