self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', (event) => {
  const payload = {
    title: '收到新推送',
    body: '这是一条来自 iOS Push API 的测试消息',
    url: './',
    tag: 'ios-push-test',
    icon: '',
    badge: 1
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      if (parsed && typeof parsed === 'object') {
        if (parsed.title) payload.title = parsed.title;
        if (parsed.body) payload.body = parsed.body;
        if (parsed.url) payload.url = parsed.url;
        if (parsed.tag) payload.tag = parsed.tag;
        if (parsed.icon) payload.icon = parsed.icon;
        if (typeof parsed.badge === 'number') payload.badge = parsed.badge;
      }
    } catch (e) {
      payload.body = event.data.text();
    }
  }

  const options = {
    body: payload.body,
    tag: payload.tag,
    data: { url: payload.url }
  };

  if (payload.icon) {
    options.icon = payload.icon;
  }

  const tasks = [self.registration.showNotification(payload.title, options)];

  if (typeof payload.badge === 'number' && self.navigator && 'setAppBadge' in self.navigator) {
    tasks.push(self.navigator.setAppBadge(payload.badge).catch(() => {}));
  }

  event.waitUntil(Promise.all(tasks));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || './';
  const tasks = [];

  if (self.navigator && 'clearAppBadge' in self.navigator) {
    tasks.push(self.navigator.clearAppBadge().catch(() => {}));
  }

  tasks.push(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          return client.focus();
        }
      }
      return self.clients.openWindow(targetUrl);
    })
  );

  event.waitUntil(Promise.all(tasks));
});
