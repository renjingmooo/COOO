const layer = document.querySelector('#map-markers');
const markerSvg = document.querySelector('#world-map');
const empty = document.querySelector('#map-empty');
const bubble = document.querySelector('#map-place-bubble');
const viewport = document.querySelector('#map-viewport');
const world = document.querySelector('#map-world');
const worldTransform = document.querySelector('#world-transform');
const mapArt = document.querySelector('.world-map-art');
const wrappedWorlds = [-2, -1, 1, 2].map(offset => {
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', '#world-transform');
  use.setAttribute('aria-hidden', 'true');
  use.setAttribute('pointer-events', 'none');
  mapArt.appendChild(use);
  return {offset, element: use};
});
const canvas = document.querySelector('.map-canvas');
const places = window.MAP_PLACES || [];
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
let restoreState = null;
const navigationType = performance.getEntriesByType('navigation')[0]?.type;
const returningFromAlbum = sessionStorage.getItem('returnToFootprint') === '1' && navigationType === 'back_forward';
if (returningFromAlbum) {
  try { restoreState = JSON.parse(sessionStorage.getItem('footprintReturnState') || 'null'); } catch {}
} else {
  sessionStorage.removeItem('footprintReturnState');
  sessionStorage.removeItem('returnToFootprint');
}

layer.innerHTML = places.map(place => {
  const [longitude, latitude] = place.coordinates;
  const x = ((((Number(longitude) - 160 + 180) % 360 + 360) % 360) / 360 * 1000).toFixed(2);
  const y = ((90 - Number(latitude)) / 180 * 500).toFixed(2);
  const name = escapeHTML(place.name || place.place || 'Travel destination');
  const albumId = escapeHTML(place.albumId || '');
  const label = place.albumId ? `${name}, click to open album` : `Show ${name}`;
  return [-2, -1, 0, 1, 2].map(copy => `<g class="map-marker ${place.type === 'together' ? 'is-together' : 'is-solo'} ${place.albumId ? 'has-album' : ''} ${copy ? 'is-wrap-copy' : ''}" tabindex="${copy ? '-1' : '0'}" ${copy ? 'aria-hidden="true"' : 'role="button" aria-label="' + label + '"'} data-copy="${copy}" data-name="${name}" data-album-id="${albumId}" data-x="${x}" data-y="${y}"><circle class="map-marker-hit" r="13" fill="#000" fill-opacity="0"/><circle class="map-dot" r="3.2"/></g>`).join('');
}).join('');
empty.hidden = places.length > 0;

let scale = 1, translateX = 0, translateY = 0, sceneWidth = 0, sceneHeight = 0;
let initialized = false, activeMarker = null, drag = null, pinch = null, suppressClick = false;
const pointers = new Map();
let minScale = 1;
const maxScale = 16;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const midpoint = (a, b) => ({x: (a.x + b.x) / 2, y: (a.y + b.y) / 2});
const localPoint = event => {
  const rect = viewport.getBoundingClientRect();
  return {x: event.clientX - rect.left, y: event.clientY - rect.top};
};

function limitTranslation() {
  const width = sceneWidth * scale, height = sceneHeight * scale;
  // Repeat the world horizontally so panning never hits a left or right edge.
  if (width > 0) translateX = ((translateX % width) + width) % width - width;
  if (height <= viewport.clientHeight) translateY = (viewport.clientHeight - height) / 2;
  else translateY = clamp(translateY, viewport.clientHeight - height, 0);
}
function updateMarkerPositions() {
  for (const marker of layer.querySelectorAll('.map-marker')) {
    const x = Number(marker.dataset.x) / 1000 * sceneWidth * scale + translateX + Number(marker.dataset.copy) * sceneWidth * scale;
    const y = Number(marker.dataset.y) / 500 * sceneHeight * scale + translateY;
    marker.setAttribute('transform', `translate(${x} ${y})`);
  }
}
function positionBubble() {
  if (!activeMarker || bubble.hidden) return;
  const canvasRect = canvas.getBoundingClientRect();
  const markerRect = activeMarker.getBoundingClientRect();
  bubble.style.left = `${markerRect.left + markerRect.width / 2 - canvasRect.left}px`;
  bubble.style.top = `${markerRect.top + markerRect.height / 2 - canvasRect.top}px`;
  const margin = 8;
  const bubbleRect = bubble.getBoundingClientRect();
  let dx = 0, dy = 0;
  if (bubbleRect.left < canvasRect.left + margin) dx = canvasRect.left + margin - bubbleRect.left;
  else if (bubbleRect.right > canvasRect.right - margin) dx = canvasRect.right - margin - bubbleRect.right;
  if (bubbleRect.top < canvasRect.top + margin) dy = canvasRect.top + margin - bubbleRect.top;
  else if (bubbleRect.bottom > canvasRect.bottom - margin) dy = canvasRect.bottom - margin - bubbleRect.bottom;
  if (dx || dy) {
    bubble.style.left = `${(parseFloat(bubble.style.left) || 0) + dx}px`;
    bubble.style.top = `${(parseFloat(bubble.style.top) || 0) + dy}px`;
  }
}
function renderTransform() {
  limitTranslation();
  const x = translateX / sceneWidth * 1000;
  const y = translateY / sceneHeight * 500;
  worldTransform.setAttribute('transform', `translate(${x} ${y}) scale(${scale})`);
  for (const {offset, element} of wrappedWorlds) {
    element.setAttribute('transform', `translate(${offset * 1000 * scale} 0)`);
  }
  worldTransform.querySelector('#world-land')?.setAttribute('stroke-width', String(.72 / scale));
  // Filled visited areas are transformed with the map too, so scale their
  // outline widths inversely just like the underlying country boundaries.
  worldTransform.querySelector('#visited-country-fills')?.setAttribute('stroke-width', String(.72 / scale));
  worldTransform.querySelector('#visited-admin1-fills')?.setAttribute('stroke-width', String(.68 / scale));
  worldTransform.querySelector('#china-provinces')?.setAttribute('stroke-width', String(.68 / scale));
  worldTransform.querySelector('#australia-states')?.setAttribute('stroke-width', String(.68 / scale));
  const showCoreAdmin1 = scale >= 2;
  world.classList.toggle('show-core-admin1', showCoreAdmin1);
  for (const id of ['#china-provinces', '#australia-states', '#core-admin1']) {
    worldTransform.querySelector(id)?.setAttribute('opacity', showCoreAdmin1 ? '1' : '0');
  }
  const showMapMarkers = scale >= 2;
  markerSvg.classList.toggle('show-map-markers', showMapMarkers);
  if (!showMapMarkers && activeMarker) hideBubble();
  for (const marker of layer.querySelectorAll('.map-marker[data-copy="0"]')) {
    const tabIndex = showMapMarkers ? 0 : -1;
    if (marker.tabIndex !== tabIndex) marker.tabIndex = tabIndex;
  }
  updateMarkerPositions();
  positionBubble();
}
function fitScene() {
  const width = viewport.clientWidth;
  if (!width) return;
  sceneWidth = width;
  sceneHeight = width / 2;
  minScale = Math.max(1, viewport.clientHeight / sceneHeight);
  if (scale < minScale) scale = minScale;
  world.style.width = `${sceneWidth}px`;
  world.style.height = `${sceneHeight}px`;
  markerSvg.setAttribute('width', String(viewport.clientWidth));
  markerSvg.setAttribute('height', String(viewport.clientHeight));
  markerSvg.setAttribute('viewBox', `0 0 ${viewport.clientWidth} ${viewport.clientHeight}`);
  if (!initialized) {
    if (restoreState) {
      scale = clamp(Number(restoreState.scale) || 1, minScale, maxScale);
      translateX = (Number(restoreState.xRatio) || 0) * sceneWidth;
      translateY = (Number(restoreState.yRatio) || 0) * sceneHeight;
    } else {
      const mobileFit = viewport.clientHeight / sceneHeight;
      scale = clamp(Math.max(minScale, mobileFit), minScale, 1.42);
      translateX = (viewport.clientWidth - sceneWidth * scale) / 2;
      translateY = (viewport.clientHeight - sceneHeight * scale) / 2;
    }
    initialized = true;
  }
  renderTransform();
  if (restoreState) {
    const marker = [...layer.querySelectorAll('.map-marker')].find(item => item.dataset.copy === '0' && item.dataset.name === restoreState.name);
    if (marker && scale >= 2) updateBubble(marker);
    restoreState = null;
    sessionStorage.removeItem('footprintReturnState');
    sessionStorage.removeItem('returnToFootprint');
  }
}
function zoomAt(nextScale, point) {
  const next = clamp(nextScale, minScale, maxScale);
  const worldX = (point.x - translateX) / scale, worldY = (point.y - translateY) / scale;
  translateX = point.x - worldX * next;
  translateY = point.y - worldY * next;
  scale = next;
  renderTransform();
}
function updateBubble(marker) {
  if (scale < 2) return;
  activeMarker = marker;
  const album = marker.dataset.albumId && (window.MEMORIES || []).find(memory => memory.id === marker.dataset.albumId);
  const previews = (album?.media || []).filter(item => item.type === 'image' && (item.url || item.src)).slice(0, 4);
  const previewMarkup = previews.length ? `<div class="map-place-preview" aria-label="Album photo preview">${previews.map((item, index) => `<img src="${escapeHTML(item.url || item.src)}" alt="${escapeHTML(marker.dataset.name)} — photo ${index + 1}" loading="lazy" decoding="async">`).join('')}</div>` : '';
  bubble.innerHTML = `<span>${escapeHTML(marker.dataset.name)}</span>${previewMarkup}${marker.dataset.albumId ? '<small class="map-place-action">Click the dot to open the album</small>' : ''}`;
  bubble.hidden = false;
  positionBubble();
}
function hideBubble() {
  bubble.hidden = true;
  activeMarker = null;
}
function restoreReturnMarker() {
  if (sessionStorage.getItem('returnToFootprint') !== '1') return;
  let saved;
  try { saved = JSON.parse(sessionStorage.getItem('footprintReturnState') || 'null'); } catch {}
  const marker = [...layer.querySelectorAll('.map-marker')].find(item => item.dataset.copy === '0' && item.dataset.name === saved?.name);
  if (marker && scale >= 2) updateBubble(marker);
  sessionStorage.removeItem('footprintReturnState');
  sessionStorage.removeItem('returnToFootprint');
}
function openAlbum(marker) {
  if (scale < 2) return;
  if (!marker.dataset.albumId) {
    updateBubble(marker);
    return;
  }
  sessionStorage.setItem('footprintReturnState', JSON.stringify({
    scale,
    xRatio: translateX / sceneWidth,
    yRatio: translateY / sceneHeight,
    name: marker.dataset.name,
  }));
  sessionStorage.setItem('returnToFootprint', '1');
  window.location.href = `index.html#album=${encodeURIComponent(marker.dataset.albumId)}`;
}

viewport.addEventListener('wheel', event => {
  event.preventDefault();
  const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.clientHeight : 1;
  const delta = clamp(event.deltaY * unit, -260, 260);
  const sensitivity = event.ctrlKey ? .007 : .0038;
  zoomAt(scale * Math.exp(-delta * sensitivity), localPoint(event));
}, {passive: false});

viewport.addEventListener('pointerdown', event => {
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  const point = localPoint(event);
  pointers.set(event.pointerId, point);
  suppressClick = false;
  if (pointers.size === 1) {
    drag = {id: event.pointerId, start: point, x: translateX, y: translateY, moved: false};
    pinch = null;
    viewport.classList.add('is-dragging');
  } else if (pointers.size >= 2) {
    const [a, b] = [...pointers.values()].slice(0, 2);
    const center = midpoint(a, b);
    pinch = {distance: distance(a, b), scale, x: (center.x - translateX) / scale, y: (center.y - translateY) / scale};
    drag = null;
  }
}, {passive: true});

window.addEventListener('pointermove', event => {
  if (!pointers.has(event.pointerId)) return;
  const point = localPoint(event);
  pointers.set(event.pointerId, point);
  if (pointers.size >= 2 && pinch) {
    const [a, b] = [...pointers.values()].slice(0, 2), center = midpoint(a, b);
    const pinchRatio = distance(a, b) / Math.max(1, pinch.distance);
    const next = clamp(pinch.scale * Math.pow(pinchRatio, 1.22), minScale, maxScale);
    translateX = center.x - pinch.x * next;
    translateY = center.y - pinch.y * next;
    scale = next;
    renderTransform();
    suppressClick = true;
  } else if (drag && drag.id === event.pointerId) {
    const dx = point.x - drag.start.x, dy = point.y - drag.start.y;
    if (Math.hypot(dx, dy) > 5) drag.moved = true;
    if (drag.moved) {
      translateX = drag.x + dx;
      translateY = drag.y + dy;
      renderTransform();
      suppressClick = true;
    }
  }
}, {passive: true});

window.addEventListener('pointerup', event => {
  if (!pointers.has(event.pointerId)) return;
  pointers.delete(event.pointerId);
  viewport.classList.remove('is-dragging');
  if (pointers.size >= 2) {
    const [a, b] = [...pointers.values()].slice(0, 2), center = midpoint(a, b);
    pinch = {distance: distance(a, b), scale, x: (center.x - translateX) / scale, y: (center.y - translateY) / scale};
  } else if (pointers.size === 1) {
    const [id, point] = [...pointers.entries()][0];
    drag = {id, start: point, x: translateX, y: translateY, moved: false};
    pinch = null;
  } else {
    drag = null;
    pinch = null;
    setTimeout(() => { suppressClick = false; }, 0);
  }
}, {passive: true});
window.addEventListener('pointercancel', event => {
  pointers.delete(event.pointerId);
  if (!pointers.size) {
    drag = null;
    pinch = null;
    viewport.classList.remove('is-dragging');
  }
}, {passive: true});
viewport.addEventListener('click', event => {
  if (suppressClick) {
    event.preventDefault();
    event.stopPropagation();
    suppressClick = false;
  }
}, true);

layer.querySelectorAll('.map-marker').forEach(marker => {
  marker.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse' || event.pointerType === 'pen') updateBubble(marker);
  });
  marker.addEventListener('pointerleave', event => {
    if ((event.pointerType === 'mouse' || event.pointerType === 'pen') && activeMarker === marker) hideBubble();
  });
  marker.addEventListener('focus', () => updateBubble(marker));
  marker.addEventListener('blur', () => { if (activeMarker === marker) hideBubble(); });
  marker.addEventListener('click', event => { event.stopPropagation(); openAlbum(marker); });
  marker.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openAlbum(marker);
    }
  });
});
canvas.addEventListener('click', event => {
  if (!event.target.closest('.map-marker') && !event.target.closest('#map-place-bubble')) {
    hideBubble();
  }
});
viewport.addEventListener('keydown', event => {
  if (event.key === 'Escape') hideBubble();
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
    event.preventDefault();
    const amount = 48;
    if (event.key === 'ArrowLeft') translateX += amount;
    if (event.key === 'ArrowRight') translateX -= amount;
    if (event.key === 'ArrowUp') translateY += amount;
    if (event.key === 'ArrowDown') translateY -= amount;
    renderTransform();
  }
});

new ResizeObserver(fitScene).observe(viewport);
fitScene();
window.addEventListener('pageshow', restoreReturnMarker);
