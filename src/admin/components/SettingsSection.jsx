import { useEffect, useState } from 'react';
import { Save, RotateCcw } from 'lucide-react';
import { useCatalogue } from '../../context/CatalogueContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/ui/Button';
import { Card } from '../../components/ui/Form';

/**
 * A card that edits a subset of settings keys with its own Save button.
 * children: (draft, set, errors) => JSX
 */
export default function SettingsSection({ title, description, keys, validate, children }) {
  const { settings, updateSettings } = useCatalogue();
  const toast = useToast();
  const pick = () => Object.fromEntries(keys.map((k) => [k, settings[k]]));
  const [draft, setDraft] = useState(pick);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const dirty = keys.some((k) => JSON.stringify(draft[k]) !== JSON.stringify(settings[k]));

  // Pick up external changes (import, reset, other tab) when there are no local edits.
  useEffect(() => {
    if (!dirty) setDraft(pick());
  }, [settings]); // eslint-disable-line react-hooks/exhaustive-deps

  const set = (k, v) => setDraft((d) => ({ ...d, [k]: v }));

  const save = async (e) => {
    e.preventDefault();
    const errs = validate ? validate(draft) : {};
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast.error('Please fix the highlighted fields.');
      return;
    }
    setSaving(true);
    try {
      await updateSettings(draft);
      toast.success(`${title} saved — website updated`);
    } catch (err) {
      toast.error(`Could not save: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} noValidate>
      <Card title={title} description={description}>
        <div className="space-y-5">{children(draft, set, errors)}</div>
        <div className="mt-6 flex items-center justify-end gap-2 border-t border-walnut-100 pt-4">
          {dirty && (
            <>
              <span className="mr-auto text-xs font-medium text-amber-700">Unsaved changes</span>
              <Button variant="ghost" size="sm" icon={RotateCcw} onClick={() => { setDraft(pick()); setErrors({}); }}>Revert</Button>
            </>
          )}
          <Button type="submit" size="sm" icon={Save} loading={saving} disabled={!dirty}>Save</Button>
        </div>
      </Card>
    </form>
  );
}

/** Image setting that saves immediately on upload/remove. */
export function useImageSetting() {
  const { updateSettings } = useCatalogue();
  const toast = useToast();
  return (key, label) => async (id) => {
    try {
      await updateSettings({ [key]: id });
      toast.success(id ? `${label} updated` : `${label} removed`);
    } catch (e) {
      toast.error(e.message);
    }
  };
}
