import { CoinIcon, TrophyIcon } from 'nibble-ui';
import { useI18n } from '../i18n';

/** A persistent reward receipt, not a timed toast. The battle owns the balance. */
export function LootDrop({ gold }: { gold: number }) {
  const { locale } = useI18n();
  return (
    <span className="nb-font-display inline-flex flex-wrap items-center gap-2 font-bold">
      <TrophyIcon size={18} /> {locale === 'vi' ? 'Chiến thắng!' : 'Victory!'}
      <CoinIcon size={16} /> +{gold} {locale === 'vi' ? 'vàng' : 'gold'}
    </span>
  );
}
