const form = document.querySelector('#travel-form');
const query = document.querySelector('#travel-query');
const message = document.querySelector('#form-message');
const submit = form.querySelector('.submit-button');
const planningState = document.querySelector('#planning-state');
const results = document.querySelector('#results');
const statusHeading = document.querySelector('#status-heading');
const statusCopy = document.querySelector('#status-copy');
const agentCount = document.querySelector('#agent-count');
let threadId = null;
let statusTimer;

const stages = [
  ['Reviewing your request', 'Setting the shape of a trip that fits what you have in mind.'],
  ['Checking flight options', 'Looking for sensible routes and timing.'],
  ['Finding places to stay', 'Collecting accommodation ideas around your priorities.'],
  ['Building your itinerary', 'Pulling the details into a practical day-by-day plan.']
];

function escapeHtml(value = '') {
  return value.replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;' }[char]));
}

function formatContent(value) {
  const text = escapeHtml(String(value || 'No details returned for this section.'));
  let html = text
    .replace(/^### (.*$)/gim, '<h3>$1</h3>')
    .replace(/^## (.*$)/gim, '<h2>$1</h2>')
    .replace(/^# (.*$)/gim, '<h1>$1</h1>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>');
  html = html.split(/\n{2,}/).map(block => {
    if (/^<h[1-3]>/.test(block)) return block;
    const lines = block.split('\n');
    if (lines.every(line => /^[-*] /.test(line))) return `<ul>${lines.map(line => `<li>${line.slice(2)}</li>`).join('')}</ul>`;
    if (lines.every(line => /^\d+\. /.test(line))) return `<ol>${lines.map(line => `<li>${line.replace(/^\d+\. /, '')}</li>`).join('')}</ol>`;
    return `<p>${lines.join('<br>')}</p>`;
  }).join('');
  return html;
}

function updateLoading(stage = 0) {
  const [heading, copy] = stages[stage % stages.length];
  statusHeading.textContent = heading;
  statusCopy.textContent = copy;
}

function setLoading(isLoading) {
  submit.disabled = isLoading;
  submit.querySelector('span').textContent = isLoading ? 'Planning your trip' : 'Build my plan';
  planningState.hidden = !isLoading;
  if (isLoading) {
    results.hidden = true;
    updateLoading(0);
    let stage = 1;
    statusTimer = setInterval(() => updateLoading(stage++), 2600);
    setTimeout(() => planningState.scrollIntoView({ behavior: 'smooth', block: 'center' }), 100);
  } else clearInterval(statusTimer);
}

document.querySelectorAll('.suggestion').forEach(button => {
  button.addEventListener('click', () => { query.value = button.textContent; query.focus(); });
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  const travelRequest = query.value.trim();
  message.textContent = '';
  if (!travelRequest) { message.textContent = 'Add a few trip details to get started.'; query.focus(); return; }
  setLoading(true);
  try {
    const response = await fetch('/api/travel', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: travelRequest, thread_id: threadId })
    });
    const data = await response.json();
    if (!response.ok || !data.success) throw new Error(data.error || 'We could not build that plan. Please try again.');
    threadId = data.thread_id;
    document.querySelector('#answer-content').innerHTML = formatContent(data.answer);
    document.querySelector('#flight-content').innerHTML = formatContent(data.flight_results);
    document.querySelector('#hotel-content').innerHTML = formatContent(data.hotel_results);
    document.querySelector('#itinerary-content').innerHTML = formatContent(data.itinerary);
    agentCount.textContent = data.llm_calls ? `${data.llm_calls} planning steps completed` : '';
    results.hidden = false;
    setTimeout(() => results.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80);
  } catch (error) {
    message.textContent = error.message || 'Something went wrong. Please try again.';
    document.querySelector('.planner').scrollIntoView({ behavior: 'smooth', block: 'center' });
  } finally { setLoading(false); }
});

document.querySelector('#new-plan').addEventListener('click', () => {
  results.hidden = true; query.value = ''; query.focus();
  document.querySelector('.planner').scrollIntoView({ behavior: 'smooth', block: 'center' });
});
