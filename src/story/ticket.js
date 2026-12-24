import { dedication } from './content.js';

export function ticketImage() {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 1360;
  const c = canvas.getContext('2d');
  c.fillStyle = '#fff1da';
  c.fillRect(0,0,960,1360);
  c.strokeStyle = '#ae8152';
  c.lineWidth = 3;
  c.strokeRect(35,35,890,1290);
  c.strokeRect(45,45,870,1270);
  c.textAlign = 'center';
  function line(text,y,size,colour = '#542d3d') {
    c.font = `${size}px Georgia, KaiTi, serif`;
    c.fillStyle = colour;
    c.fillText(text,480,y,790);
  }
  line('✦   O U R    S T O R Y   ✦',146,36,'#996a3d');
  line('我们的故事，才刚刚开始',265,64);
  line(`${dedication.date}    /    第五次见面    /    双人纪念票`,363,35);
  c.setLineDash([10,9]);
  for (const y of [438,1000]) {
    c.beginPath(); c.moveTo(80,y); c.lineTo(880,y); c.stroke();
    for (const x of [0,960]) {
      c.clearRect(x-20,y-12,40,24);
    }
  }
  ['主演：你和我','第一次看电影，一起吃冰淇淋','第一次牵起你的手',
    ...dedication.movies,'认识你后的第一个圣诞节'].forEach((s,i)=>line(s,530+80*i,42));
  line('下一段故事，由我们一起写。',1110,44);
  line('To be continued…',1220,54,'#996a3d');
  return canvas.toDataURL('image/png');
}
