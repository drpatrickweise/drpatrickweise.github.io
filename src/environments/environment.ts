export const environment = {
  production: false,
  mqttUrl: 'wss://placeholder.s1.eu.hivemq.cloud:8884/mqtt',
  mqttUsername: 'placeholder',
  mqttPassword: 'placeholder',
  users: [
    { username: 'user1', hash: '$2a$10$placeholderHashForDevelopmentOnly111111111111111111111' },
    { username: 'user2', hash: '$2a$10$placeholderHashForDevelopmentOnly222222222222222222222' },
  ],
  tracker1Topic: 'hunde/tracker1/gps',
  tracker2Topic: 'hunde/tracker2/gps',
  tracker1Name: 'Hund 1',
  tracker2Name: 'Hund 2',
};
