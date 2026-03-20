import { auth } from './backend/config/auth.config';

async function test() {
  try {
    const session = await auth.api.getSession({
      headers: new Headers({
        cookie: 'zelybra_user=test'
      })
    });
    console.log('Session', session);
  } catch (error) {
    console.error('AUTH CRASHED:', error);
  }
}

test();
