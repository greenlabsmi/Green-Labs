window.clarity = window.clarity || function () {
  (window.clarity.q = window.clarity.q || []).push(arguments);
};

const clarityTag = document.createElement('script');
clarityTag.async = true;
clarityTag.src = 'https://www.clarity.ms/tag/w5zkqgu1up';
document.head.append(clarityTag);

document.addEventListener('click', event => {
  const action = event.target.closest('[data-track]')?.dataset.track;
  if (action) window.clarity('event', 'green_labs_' + action);
});
