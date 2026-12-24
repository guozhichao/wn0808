export const dedication = {
  movies: ['第一场 · 双人座', '第二场 · 双人座'],
  date: '2026 · 12',
};

export function isClassic(search) {
  const query = new URLSearchParams(search);
  return query.has('classic') || query.has('s');
}

const scene = (id, seconds, text, art = '') => ({ id, seconds, text, art });
export const pages = [
  scene('night',7,'还记得我跟你说过吗？\n第一次见面前，我常在深夜翻你的朋友圈。\n那时就想多了解你一点。'),
  scene('meet',4,'后来，我终于见到了你。','♡'),
  scene('month',4,'一转眼，我们认识一个多月了。','1'),
  scene('two',4,'一起看了两场电影。','2'),
  scene('ice',5,'第一次看电影那天，\n我们一起吃了冰淇淋。','ice'),
  scene('hands',6,'也是那天，我第一次牵起了你的手。\n我紧张了好久，也偷偷开心了好久。','hands'),
  scene('movie',5,'第二场电影散场后，\n我迟迟舍不得走。'),
  scene('minute',5,'其实，就是想再和你待一会儿。\n哪怕只多一分钟。'),
  scene('gift',5,'认识你后的第一个圣诞节，\n我把这些回忆藏进了这棵圣诞树。','fallback'),
  scene('dream',5,'今年的愿望很简单。\n还想和你一起看下一场电影。'),
  scene('fire0',5,'感谢遇见你','fire'),
  scene('kiss',17,'','couple'),
];
export const restoreIndex = id => Math.max(0, pages.findIndex(p => p.id === id));
