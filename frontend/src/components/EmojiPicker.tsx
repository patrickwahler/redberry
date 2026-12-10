import { useI18n } from '../i18n';

const PRESET_EMOJIS = ['⛏️', '🏰', '🌲', '💎', '⚔️', '🔥', '🐉', '🧱', '🌍', '🎮', '⭐', '🏠'];

interface EmojiPickerProps {
  id: string;
  value: string;
  onChange: (next: string) => void;
}

export function EmojiPicker({ id, value, onChange }: EmojiPickerProps) {
  const { t } = useI18n();

  return (
    <div className="form-field">
      <label htmlFor={id} className="form-label">
        {t('instance.iconLabel')}
      </label>
      <div className="emoji-picker">
        <input
          id={id}
          type="text"
          className="form-input emoji-picker__input"
          value={value}
          maxLength={8}
          placeholder="⛏️"
          aria-label={t('instance.iconLabel')}
          onInput={(e) => onChange((e.target as HTMLInputElement).value)}
        />
        <div className="emoji-picker__presets" role="group" aria-label={t('instance.iconPresetsAria')}>
          <button
            type="button"
            className="emoji-btn"
            aria-pressed={value === ''}
            onClick={() => onChange('')}
            title={t('instance.iconNone')}
          >
            —
          </button>
          {PRESET_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              className="emoji-btn"
              aria-pressed={value === emoji}
              onClick={() => onChange(emoji)}
            >
              {emoji}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
