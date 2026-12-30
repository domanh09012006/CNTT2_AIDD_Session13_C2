import {useEffect, useState} from 'react';
import DateField from './DateField.jsx';

const INVALID_CAPACITY_MESSAGE = 'Số người dự họp phải là số nguyên dương lớn hơn 0';

function parseMinCapacity(raw) {
  const trimmed = raw.trim();
  if (trimmed === '') return {valid: true, value: ''};
  if (!/^\d+$/.test(trimmed)) return {valid: false, error: INVALID_CAPACITY_MESSAGE};
  const num = Number(trimmed);
  if (!Number.isSafeInteger(num) || num < 1) return {valid: false, error: INVALID_CAPACITY_MESSAGE};
  return {valid: true, value: trimmed};
}

export default function RoomsView({onBookRoom}) {
  const [date, setDate] = useState('2027-03-15');
  const [minCapacity, setMinCapacity] = useState('');
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const parsed = parseMinCapacity(minCapacity);
    if (!parsed.valid) {
      setRooms([]);
      setLoading(false);
      setError(parsed.error);
      return () => {
        cancelled = true;
      };
    }

    setLoading(true);
    setError('');

    const params = new URLSearchParams({date});
    if (parsed.value !== '') {
      params.set('minCapacity', parsed.value);
    }

    fetch(`/api/rooms?${params.toString()}`)
      .then(async (response) => {
        if (!response.ok) {
          const body = await response.json().catch(() => ({}));
          throw new Error(body.error || 'Không tải được danh sách phòng');
        }
        return response.json();
      })
      .then((data) => {
        if (!cancelled) setRooms(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setRooms([]);
          setError(err.message);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [date, minCapacity]);

  return (
    <section className="page-section">
      <h1 className="page-title">Phòng họp</h1>

      <div className="filter-bar">
        <DateField
          value={date}
          onChange={setDate}
          prefix="Ngày: "
          className="date-pill"
          ariaLabel="Lọc theo ngày"
        />
        <label className="capacity-filter">
          <span>Số người:</span>
          <input
            type="text"
            inputMode="numeric"
            className="capacity-input"
            placeholder="VD: 8"
            aria-label="Lọc theo số người dự họp"
            value={minCapacity}
            onChange={(event) => setMinCapacity(event.target.value)}
          />
        </label>
      </div>

      {error && (
        <p className="feedback error filter-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="muted-text">Đang tải danh sách phòng...</p>
      ) : error ? null : rooms.length === 0 ? (
        <p className="muted-text">Không có phòng phù hợp với số người yêu cầu.</p>
      ) : (
        <div className="card-grid">
          {rooms.map((room) => {
            const slots = room.bookedSlots || [];
            return (
              <article key={room.id} className="card">
                <h2 className="card-title">{room.name}</h2>
                <p className="card-meta">Sức chứa: {room.capacity} người</p>
                <div className="slot-list">
                  {slots.length === 0 ? (
                    <p className="slot-empty">Còn trống cả ngày</p>
                  ) : (
                    slots.map((slot, index) => (
                      <p key={`${slot.startTime}-${slot.endTime}-${index}`} className="slot-booked">
                        {slot.startTime}–{slot.endTime} đã đặt
                      </p>
                    ))
                  )}
                </div>
                <div className="card-actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onBookRoom(String(room.id), date)}
                  >
                    Đặt phòng này
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
