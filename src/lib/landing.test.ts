import { expect, it } from 'vitest';
import { reportThreadAt, reportThreadOpen, threadNow } from './landing';

it('the thread on show is the row under the pointer, else the row opened last, and only an opening asks for a look', () => {
  expect(threadNow()).toBeNull();
  reportThreadAt('cannae');
  expect(threadNow()).toEqual({ id: 'cannae', opened: false });
  // clicked where the pointer already is
  reportThreadOpen('cannae', true);
  expect(threadNow()).toEqual({ id: 'cannae', opened: true });
  // the pointer over another row and off again: back to the open one, with nothing newly asked
  reportThreadAt('zama');
  expect(threadNow()).toEqual({ id: 'zama', opened: false });
  reportThreadAt(null);
  expect(threadNow()).toEqual({ id: 'cannae', opened: false });
  // a row of the other list opens, and closes again
  reportThreadOpen('peace', true);
  expect(threadNow()).toEqual({ id: 'peace', opened: true });
  reportThreadOpen('peace', false);
  expect(threadNow()).toEqual({ id: 'cannae', opened: false });
  reportThreadOpen('cannae', false);
  expect(threadNow()).toBeNull();
});
