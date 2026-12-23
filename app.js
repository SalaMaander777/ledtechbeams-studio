'use strict';
const $ = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const hero = $('.hero');
const light = $('.switch');
light.onclick = $('.theme').onclick = () => {
  const on = hero.classList.toggle('lit');
  document.body.classList.toggle('night',on);
  for (const control of [light, $('.theme')]) {
    control.setAttribute('aria-checked', String(on));
    control.querySelector('span').textContent = on ? 'Выключить свет' : 'Включить свет';
  }
};

const burger = $('.burger');
function setMenu(open) {
  $('header').classList.toggle('menu', open);
  burger.setAttribute('aria-expanded', String(open));
}
burger.onclick = () => setMenu(burger.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', e => {
  if (!burger.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('header.menu')) {
    setMenu(false);
    burger.focus();
  }
});
$('header').addEventListener('focusout', e => {
  if (!$('header').contains(e.relatedTarget)) setMenu(false);
});

const task = $('select');
const serviceImage = $('.servicepic img');
all('.serviceList details').forEach(row => {
  const title = row.querySelector('summary').textContent;
  task.add(new Option(title, title));
  const action = document.createElement('button');
  action.className = 'link';
  action.dataset.order = title;
  action.innerHTML = 'Узнать стоимость <svg><use href="#up"/></svg>';
  row.append(action);
  row.name = 'services';
  row.ontoggle = () => {
    if (!row.open) return;
    serviceImage.src = 'assets/' + row.dataset.pic + '.webp';
    serviceImage.alt = title;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      serviceImage.animate([{opacity:.4,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:350});
    if (row.getBoundingClientRect().top < 0) row.scrollIntoView({block:'nearest'});
  };
});

const rail = $('.rail');
const shots = all('.shot');
function slide(direction) {
  const end = rail.scrollWidth - rail.clientWidth;
  const step = shots[1].offsetLeft - shots[0].offsetLeft;
  let target = rail.scrollLeft + direction * step;
  if (direction > 0 && rail.scrollLeft >= end - 2) target = 0;
  if (direction < 0 && rail.scrollLeft < 2) target = end;
  rail.scrollTo({left:target,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant':'smooth'});
}
$('#works .prev').onclick = () => slide(-1);
$('#works .next').onclick = () => slide(1);

const viewer = $('#viewer');
let current = 0;
function photo(n) {
  current = (n + shots.length) % shots.length;
  const source = shots[current].querySelector('img');
  $('#viewer img').src = source.src;
  $('#viewer img').alt = source.alt;
  $('#caption').textContent = shots[current].textContent;
}
shots.forEach((shot,i) => shot.onclick = () => {
  photo(i);
  viewer.showModal();
});
$('#viewer .prev').onclick = () => photo(current - 1);
$('#viewer .next').onclick = () => photo(current + 1);
viewer.onkeydown = e => {
  if (e.key === 'ArrowLeft') photo(current - 1);
  if (e.key === 'ArrowRight') photo(current + 1);
};
let start;
viewer.ontouchstart = e => start = e.touches[0].clientX;
viewer.ontouchend = e => {
  const dx = e.changedTouches[0].clientX - start;
  if (Math.abs(dx) > 50) photo(current - Math.sign(dx));
};

const slider = $('.compare input');
function compare(value) {
  slider.value = value;
  all('.choose button').forEach((button,i) => button.setAttribute('aria-pressed', String(Number(value) === [100,50,0][i])));
  slider.setAttribute('aria-valuetext', value + '% тёплого света');
  $('.compare').style.setProperty('--pos',value+'%');
}
slider.oninput = () => compare(slider.value);
all('.choose button').forEach((button,i) => button.onclick = () => compare([100,50,0][i]));

all('dialog').forEach(d => {
  d.querySelector('.close').onclick = () => d.close();
  d.addEventListener('click', e => {
    const box = d.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) d.close();
  });
});
const request = $('#request');
const form = $('form');
const draft = $('#draft');
const car = form.elements.car;
function edit() {
  draft.hidden = true;
  form.hidden = false;
  request.scrollTop = 0;
  car.focus();
}
all('[data-order]').forEach(b => b.onclick = () => {
  if (b.dataset.order) task.value = b.dataset.order;
  request.showModal();
  edit();
});
$('#edit').onclick = edit;
form.onsubmit = e => {
  e.preventDefault();
  const note = form.elements.comment.value.trim();
  const body = ['Здравствуйте! Подскажите, пожалуйста, стоимость работ.','Автомобиль — '+car.value.trim(),'Услуга — '+task.value, note].filter(Boolean).join('\n');
  $('.message').textContent = body;
  $('#draft a').href = 'mailto:ledtechbeams@yandex.ru?subject='+encodeURIComponent('Расчёт стоимости — '+car.value.trim())+'&body='+encodeURIComponent(body);
  $('#copy').textContent = 'Скопировать текст';
  form.hidden = true;
  draft.hidden = false;
  request.scrollTop = 0;
  $('.message').focus();
};
$('#copy').onclick = async () => {
  const message = $('.message');
  let done;
  try {
    await navigator.clipboard.writeText(message.textContent);
    done = true;
  } catch {
    const selection = getSelection();
    selection.selectAllChildren(message);
    done = document.execCommand('copy');
    if (done) selection.removeAllRanges();
  }
  $('#copy').textContent = done ? 'Текст скопирован' : 'Скопируйте выделенный текст';
};

const views = all('.views button');
const pictures = all('.module img');
views.forEach((button, index) => {
  button.onclick = () => {
    views.forEach((item,i) => {
      item.setAttribute('aria-pressed', String(i === index));
      pictures[i].hidden = i !== index;
    });
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      pictures[index].animate([{opacity:0,transform:'scale(.98)'},{opacity:1,transform:'scale(1)'}],{duration:350});
  };
});
