const API_BASE = 'https://api.freeapi.app/api/v1/public/quotes';
const quotesContainer = document.getElementById('quotes');
const statusEl = document.getElementById('status');
const refreshBtn = document.getElementById('refreshBtn');

let currentPage = 1;
let totalPages = null;

function createQuoteCard(quote) {
  const card = document.createElement('article');
  card.className = 'quote-card';

  const body = document.createElement('p');
  body.className = 'quote-text';
  body.textContent = quote.content;

  const author = document.createElement('p');
  author.className = 'quote-author';
  author.textContent = quote.author || 'Unknown';

  card.append(body, author);

  if (quote.tags && quote.tags.length) {
    const tagList = document.createElement('div');
    tagList.className = 'quote-tags';
    quote.tags.slice(0, 3).forEach((tag) => {
      const pill = document.createElement('span');
      pill.className = 'quote-tag';
      pill.textContent = tag;
      tagList.appendChild(pill);
    });
    card.appendChild(tagList);
  }

  return card;
}

function setStatus(message, variant = 'info') {
  statusEl.textContent = message;
  statusEl.className = `status status-${variant}`;
}

function showLoading() {
  quotesContainer.innerHTML = '';
  setStatus('Loading quotes…', 'loading');
}

async function fetchQuotes(page = 1) {
  const url = `${API_BASE}?limit=18&page=${page}`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Server returned ${response.status}`);
  }

  const json = await response.json();
  return json;
}

async function loadQuotes() {
  showLoading();

  try {
    const json = await fetchQuotes(currentPage);
    const pageData = json?.data;
    const quotes = pageData?.data ?? [];

    totalPages = pageData?.totalPages ?? totalPages;
    currentPage = pageData?.nextPage || (totalPages ? (pageData.page % totalPages) + 1 : currentPage + 1);

    if (!quotes.length) {
      setStatus('No quotes available right now. Please try again.', 'warning');
      return;
    }

    quotesContainer.innerHTML = '';
    quotes.forEach((quote) => quotesContainer.appendChild(createQuoteCard(quote)));
    setStatus(`Showing ${quotes.length} quotes — page ${pageData.page}`, 'success');
  } catch (error) {
    quotesContainer.innerHTML = '';
    setStatus('Could not load quotes. Check your network and refresh.', 'error');
    console.error('Quote fetch error:', error);
  }
}

refreshBtn.addEventListener('click', loadQuotes);
window.addEventListener('DOMContentLoaded', loadQuotes);
