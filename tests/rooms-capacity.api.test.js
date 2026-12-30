import {after, before, describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {startServer} from './server-helper.js';

describe('Rooms capacity filter API', () => {
  let server;

  before(async () => {
    server = await startServer();
  });

  after(async () => {
    await server.stop();
  });

  it('returns all rooms when minCapacity is omitted, empty, or whitespace only', async () => {
    for (const path of ['/api/rooms', '/api/rooms?minCapacity=', '/api/rooms?minCapacity=%20%20%20']) {
      const res = await server.api(path);
      assert.equal(res.status, 200);
      assert.deepEqual(
        res.body.map((r) => r.id),
        [1, 2, 3],
      );
    }
  });

  it('filters rooms by valid positive integer capacity including trimming and date combination', async () => {
    const res8 = await server.api('/api/rooms?minCapacity=8');
    assert.equal(res8.status, 200);
    assert.deepEqual(
      res8.body.map((r) => r.name),
      ['Phòng Trúc', 'Phòng Mai'],
    );

    const resTrimmed = await server.api('/api/rooms?minCapacity=%208%20');
    assert.equal(resTrimmed.status, 200);
    assert.deepEqual(
      resTrimmed.body.map((r) => r.name),
      ['Phòng Trúc', 'Phòng Mai'],
    );

    const resWithDate = await server.api('/api/rooms?minCapacity=8&date=2027-03-15');
    assert.equal(resWithDate.status, 200);
    assert.equal(resWithDate.body.length, 2);
    assert.deepEqual(resWithDate.body[0].bookedSlots, [{startTime: '13:30', endTime: '14:30'}]);
    assert.deepEqual(resWithDate.body[1].bookedSlots, []);

    const res20 = await server.api('/api/rooms?minCapacity=20');
    assert.equal(res20.status, 200);
    assert.deepEqual(
      res20.body.map((r) => r.name),
      ['Phòng Mai'],
    );

    const resOver = await server.api('/api/rooms?minCapacity=25');
    assert.equal(resOver.status, 200);
    assert.deepEqual(resOver.body, []);
  });

  it('rejects negative, zero, decimal, text, scientific, hex, binary, octal, Infinity, and unsafe integers with 400', async () => {
    const invalidValues = [
      '0',
      '-0',
      '-2',
      'abc',
      '8abc',
      '8.5',
      '.5',
      '8.',
      '+8',
      '1e1',
      '1e2',
      '1e309',
      '0x10',
      '0b1000',
      '0o10',
      'Infinity',
      '-Infinity',
      '99999999999999999999',
    ];

    for (const value of invalidValues) {
      const res = await server.api(`/api/rooms?minCapacity=${encodeURIComponent(value)}`);
      assert.equal(res.status, 400, `Expected 400 for minCapacity=${value}, got ${res.status}`);
      assert.equal(res.body.error, 'Số người dự họp phải là số nguyên dương lớn hơn 0');
    }
  });
});
