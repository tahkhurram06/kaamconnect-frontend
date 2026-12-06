import { useNavigate } from 'react-router-dom';
import { useLocalStorage } from '../../hooks/useLocalStorage.js';
import InventoryPlanner from '../../components/InventoryPlanner.jsx';
import { Button, Head } from '../../components/ui.jsx';
import { useUI } from '../../context/UIContext.jsx';

export default function PlannerPage() {
  const [items, setItems] = useLocalStorage('kc_planner_items', []);
  const nav = useNavigate();
  const { toast, confirm } = useUI();
  const clear = async () => { if (await confirm({ title: 'Clear all items?', message: 'Your inventory list will be emptied.', danger: true, confirmLabel: 'Clear' })) { setItems([]); toast.info('Inventory cleared.'); } };
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <Head eyebrow="Inventory planner" title="Plan your move before the truck arrives" sub="Your list is saved in this browser and carried into the booking flow." />
      <InventoryPlanner value={items} onChange={setItems} />
      <div className="mt-6 flex flex-wrap gap-3">
        <Button disabled={!items.length} onClick={() => nav('/customer/book')}>Use this inventory in a booking</Button>
        <Button variant="ghost" disabled={!items.length} onClick={clear}>Clear list</Button>
      </div>
    </div>
  );
}
