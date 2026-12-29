import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DesignGuidelines, SpacingRules, TypographyRules, ColorRules, CornerRadiusRules, TouchTargetRules, TypographyScale } from '../types';

const STORAGE_KEY = 'design-compliance-guidelines';

const defaultGuideline: DesignGuidelines = {
  id: '',
  name: '',
  version: '1.0.0',
  description: '',
  rules: {},
};

function Editor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [guideline, setGuideline] = useState<DesignGuidelines>(defaultGuideline);
  const [activeTab, setActiveTab] = useState<'general' | 'spacing' | 'typography' | 'colors' | 'radius' | 'touch'>('general');

  useEffect(() => {
    if (id) {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const guidelines: DesignGuidelines[] = JSON.parse(stored);
        const found = guidelines.find((g) => g.id === id);
        if (found) {
          setGuideline(found);
        }
      }
    }
  }, [id]);

  const handleSave = () => {
    if (!guideline.name.trim()) {
      alert('Please enter a name for the guideline');
      return;
    }

    const stored = localStorage.getItem(STORAGE_KEY);
    const guidelines: DesignGuidelines[] = stored ? JSON.parse(stored) : [];

    const guidelineToSave = {
      ...guideline,
      id: guideline.id || `custom-${Date.now()}`,
    };

    const existingIndex = guidelines.findIndex((g) => g.id === guidelineToSave.id);
    if (existingIndex >= 0) {
      guidelines[existingIndex] = guidelineToSave;
    } else {
      guidelines.push(guidelineToSave);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(guidelines));
    navigate('/');
  };

  const updateRules = <K extends keyof DesignGuidelines['rules']>(
    key: K,
    value: DesignGuidelines['rules'][K] | undefined
  ) => {
    setGuideline((prev) => ({
      ...prev,
      rules: {
        ...prev.rules,
        [key]: value,
      },
    }));
  };

  const tabs = [
    { id: 'general', label: 'General' },
    { id: 'spacing', label: 'Spacing' },
    { id: 'typography', label: 'Typography' },
    { id: 'colors', label: 'Colors' },
    { id: 'radius', label: 'Corner Radius' },
    { id: 'touch', label: 'Touch Targets' },
  ] as const;

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {id ? 'Edit Guideline' : 'Create Guideline'}
          </h1>
          <p className="text-gray-600 mt-1">
            Configure your design system rules
          </p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 text-gray-600 hover:text-gray-900"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
          >
            Save Guideline
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'general' && (
            <GeneralTab guideline={guideline} setGuideline={setGuideline} />
          )}
          {activeTab === 'spacing' && (
            <SpacingTab
              rules={guideline.rules.spacing}
              onChange={(rules) => updateRules('spacing', rules)}
            />
          )}
          {activeTab === 'typography' && (
            <TypographyTab
              rules={guideline.rules.typography}
              onChange={(rules) => updateRules('typography', rules)}
            />
          )}
          {activeTab === 'colors' && (
            <ColorsTab
              rules={guideline.rules.colors}
              onChange={(rules) => updateRules('colors', rules)}
            />
          )}
          {activeTab === 'radius' && (
            <RadiusTab
              rules={guideline.rules.cornerRadius}
              onChange={(rules) => updateRules('cornerRadius', rules)}
            />
          )}
          {activeTab === 'touch' && (
            <TouchTab
              rules={guideline.rules.touchTargets}
              onChange={(rules) => updateRules('touchTargets', rules)}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function GeneralTab({
  guideline,
  setGuideline,
}: {
  guideline: DesignGuidelines;
  setGuideline: React.Dispatch<React.SetStateAction<DesignGuidelines>>;
}) {
  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Name *
        </label>
        <input
          type="text"
          value={guideline.name}
          onChange={(e) => setGuideline((prev) => ({ ...prev, name: e.target.value }))}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          placeholder="e.g., My Design System"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Version
        </label>
        <input
          type="text"
          value={guideline.version}
          onChange={(e) => setGuideline((prev) => ({ ...prev, version: e.target.value }))}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          placeholder="1.0.0"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Description
        </label>
        <textarea
          value={guideline.description || ''}
          onChange={(e) => setGuideline((prev) => ({ ...prev, description: e.target.value }))}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          rows={3}
          placeholder="Describe your design system..."
        />
      </div>
    </div>
  );
}

function SpacingTab({
  rules,
  onChange,
}: {
  rules?: SpacingRules;
  onChange: (rules: SpacingRules | undefined) => void;
}) {
  const [enabled, setEnabled] = useState(!!rules);
  const [baseUnit, setBaseUnit] = useState(rules?.baseUnit ?? 4);
  const [allowedValues, setAllowedValues] = useState(rules?.allowedValues.join(', ') ?? '0, 4, 8, 12, 16, 24, 32, 48, 64');
  const [tolerance, setTolerance] = useState(rules?.tolerance ?? 1);

  useEffect(() => {
    if (enabled) {
      onChange({
        baseUnit,
        allowedValues: allowedValues.split(',').map((v) => parseInt(v.trim())).filter((v) => !isNaN(v)),
        tolerance,
      });
    } else {
      onChange(undefined);
    }
  }, [enabled, baseUnit, allowedValues, tolerance]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="spacing-enabled"
          checked={enabled}
          onChange={(e) => setEnabled(e.target.checked)}
          className="w-4 h-4 text-primary-500 rounded"
        />
        <label htmlFor="spacing-enabled" className="text-sm font-medium text-gray-700">
          Enable spacing rules
        </label>
      </div>

      {enabled && (
        <div className="space-y-6 max-w-xl">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Base Unit (px)
            </label>
            <input
              type="number"
              value={baseUnit}
              onChange={(e) => setBaseUnit(parseInt(e.target.value) || 4)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <p className="text-sm text-gray-500 mt-1">
              The base unit for your spacing grid (commonly 4px or 8px)
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Allowed Values (comma-separated)
            </label>
            <input
              type="text"
              value={allowedValues}
              onChange={(e) => setAllowedValues(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tolerance (px)
            </label>
            <input
              type="number"
              value={tolerance}
              onChange={(e) => setTolerance(parseInt(e.target.value) || 0)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
            <p className="text-sm text-gray-500 mt-1">
              Allow small variations (e.g., 1px tolerance means 15px matches 16px)
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function TypographyTab({
  rules,
  onChange,
}: {
  rules?: TypographyRules;
  onChange: (rules: TypographyRules | undefined) => void;
}) {
  const [enabled, setEnabled] = useState(!!rules);
  const [fontFamilies, setFontFamilies] = useState(rules?.fontFamilies.join(', ') ?? 'Inter, Roboto, SF Pro');
  const [scales, setScales] = useState<Record<string, TypographyScale>>(
    rules?.scales ?? {
      heading1: { size: 32, lineHeight: 40, weight: 700 },
      heading2: { size: 24, lineHeight: 32, weight: 600 },
      body: { size: 16, lineHeight: 24, weight: 400 },
      caption: { size: 12, lineHeight: 16, weight: 400 },
    }
  );

  useEffect(() => {
    if (enabled) {
      onChange({
        fontFamilies: fontFamilies.split(',').map((f) => f.trim()).filter(Boolean),
        scales,
        sizeTolerance: 1,
      });
    } else {
      onChange(undefined);
    }
  }, [enabled, fontFamilies, scales]);

  const addScale = () => {
    const name = prompt('Enter scale name (e.g., heading3):');
    if (name && !scales[name]) {
      setScales((prev) => ({
        ...prev,
        [name]: { size: 16, lineHeight: 24, weight: 400 },
      }));
    }
  };

  const removeScale = (name: string) => {
    setScales((prev) => {
      const { [name]: _, ...rest } = prev;
      return rest;
    });
  };

  const updateScale = (name: string, field: keyof TypographyScale, value: number) => {
    setScales((prev) => ({
      ...prev,
      [name]: { ...prev[name], [field]: value },
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="typography-enabled"
          checked={enabled}
          onChange={(e) => setEnabled(e.target.checked)}
          className="w-4 h-4 text-primary-500 rounded"
        />
        <label htmlFor="typography-enabled" className="text-sm font-medium text-gray-700">
          Enable typography rules
        </label>
      </div>

      {enabled && (
        <div className="space-y-6">
          <div className="max-w-xl">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Allowed Font Families (comma-separated)
            </label>
            <input
              type="text"
              value={fontFamilies}
              onChange={(e) => setFontFamilies(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-4">
              <label className="text-sm font-medium text-gray-700">Type Scales</label>
              <button
                onClick={addScale}
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                + Add Scale
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-sm text-gray-500 border-b">
                    <th className="pb-2 pr-4">Name</th>
                    <th className="pb-2 pr-4">Size (px)</th>
                    <th className="pb-2 pr-4">Line Height (px)</th>
                    <th className="pb-2 pr-4">Weight</th>
                    <th className="pb-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(scales).map(([name, scale]) => (
                    <tr key={name} className="border-b">
                      <td className="py-3 pr-4 font-medium">{name}</td>
                      <td className="py-3 pr-4">
                        <input
                          type="number"
                          value={scale.size}
                          onChange={(e) => updateScale(name, 'size', parseInt(e.target.value) || 0)}
                          className="w-20 px-2 py-1 border border-gray-300 rounded"
                        />
                      </td>
                      <td className="py-3 pr-4">
                        <input
                          type="number"
                          value={scale.lineHeight}
                          onChange={(e) => updateScale(name, 'lineHeight', parseInt(e.target.value) || 0)}
                          className="w-20 px-2 py-1 border border-gray-300 rounded"
                        />
                      </td>
                      <td className="py-3 pr-4">
                        <select
                          value={scale.weight}
                          onChange={(e) => updateScale(name, 'weight', parseInt(e.target.value))}
                          className="px-2 py-1 border border-gray-300 rounded"
                        >
                          <option value={100}>100 - Thin</option>
                          <option value={200}>200 - Extra Light</option>
                          <option value={300}>300 - Light</option>
                          <option value={400}>400 - Regular</option>
                          <option value={500}>500 - Medium</option>
                          <option value={600}>600 - Semi Bold</option>
                          <option value={700}>700 - Bold</option>
                          <option value={800}>800 - Extra Bold</option>
                          <option value={900}>900 - Black</option>
                        </select>
                      </td>
                      <td className="py-3">
                        <button
                          onClick={() => removeScale(name)}
                          className="text-red-500 hover:text-red-600"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ColorsTab({
  rules,
  onChange,
}: {
  rules?: ColorRules;
  onChange: (rules: ColorRules | undefined) => void;
}) {
  const [enabled, setEnabled] = useState(!!rules);
  const [palette, setPalette] = useState<Record<string, string[]>>(
    rules?.palette ?? {
      primary: ['#6750A4', '#EADDFF'],
      secondary: ['#625B71', '#E8DEF8'],
      error: ['#B3261E', '#F9DEDC'],
    }
  );
  const [allowOpacity, setAllowOpacity] = useState(rules?.allowOpacity ?? true);

  useEffect(() => {
    if (enabled) {
      onChange({
        palette,
        allowOpacity,
        colorTolerance: 10,
      });
    } else {
      onChange(undefined);
    }
  }, [enabled, palette, allowOpacity]);

  const addColorGroup = () => {
    const name = prompt('Enter color group name (e.g., accent):');
    if (name && !palette[name]) {
      setPalette((prev) => ({ ...prev, [name]: ['#000000'] }));
    }
  };

  const removeColorGroup = (name: string) => {
    setPalette((prev) => {
      const { [name]: _, ...rest } = prev;
      return rest;
    });
  };

  const addColor = (group: string) => {
    setPalette((prev) => ({
      ...prev,
      [group]: [...prev[group], '#000000'],
    }));
  };

  const updateColor = (group: string, index: number, color: string) => {
    setPalette((prev) => ({
      ...prev,
      [group]: prev[group].map((c, i) => (i === index ? color : c)),
    }));
  };

  const removeColor = (group: string, index: number) => {
    setPalette((prev) => ({
      ...prev,
      [group]: prev[group].filter((_, i) => i !== index),
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="colors-enabled"
          checked={enabled}
          onChange={(e) => setEnabled(e.target.checked)}
          className="w-4 h-4 text-primary-500 rounded"
        />
        <label htmlFor="colors-enabled" className="text-sm font-medium text-gray-700">
          Enable color rules
        </label>
      </div>

      {enabled && (
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="allow-opacity"
              checked={allowOpacity}
              onChange={(e) => setAllowOpacity(e.target.checked)}
              className="w-4 h-4 text-primary-500 rounded"
            />
            <label htmlFor="allow-opacity" className="text-sm text-gray-700">
              Allow opacity variations
            </label>
          </div>

          <div>
            <div className="flex justify-between items-center mb-4">
              <label className="text-sm font-medium text-gray-700">Color Palette</label>
              <button
                onClick={addColorGroup}
                className="text-sm text-primary-600 hover:text-primary-700"
              >
                + Add Color Group
              </button>
            </div>

            <div className="space-y-6">
              {Object.entries(palette).map(([groupName, colors]) => (
                <div key={groupName} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="font-medium text-gray-900 capitalize">{groupName}</h4>
                    <div className="flex gap-2">
                      <button
                        onClick={() => addColor(groupName)}
                        className="text-sm text-primary-600 hover:text-primary-700"
                      >
                        + Add Color
                      </button>
                      <button
                        onClick={() => removeColorGroup(groupName)}
                        className="text-sm text-red-500 hover:text-red-600"
                      >
                        Remove Group
                      </button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {colors.map((color, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <input
                          type="color"
                          value={color}
                          onChange={(e) => updateColor(groupName, index, e.target.value)}
                          className="w-10 h-10 rounded cursor-pointer border-0"
                        />
                        <input
                          type="text"
                          value={color}
                          onChange={(e) => updateColor(groupName, index, e.target.value)}
                          className="w-24 px-2 py-1 text-sm border border-gray-300 rounded"
                        />
                        <button
                          onClick={() => removeColor(groupName, index)}
                          className="text-gray-400 hover:text-red-500"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function RadiusTab({
  rules,
  onChange,
}: {
  rules?: CornerRadiusRules;
  onChange: (rules: CornerRadiusRules | undefined) => void;
}) {
  const [enabled, setEnabled] = useState(!!rules);
  const [allowedValues, setAllowedValues] = useState(rules?.allowedValues.join(', ') ?? '0, 4, 8, 12, 16, 24, 9999');

  useEffect(() => {
    if (enabled) {
      onChange({
        allowedValues: allowedValues.split(',').map((v) => parseInt(v.trim())).filter((v) => !isNaN(v)),
        tolerance: 1,
      });
    } else {
      onChange(undefined);
    }
  }, [enabled, allowedValues]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="radius-enabled"
          checked={enabled}
          onChange={(e) => setEnabled(e.target.checked)}
          className="w-4 h-4 text-primary-500 rounded"
        />
        <label htmlFor="radius-enabled" className="text-sm font-medium text-gray-700">
          Enable corner radius rules
        </label>
      </div>

      {enabled && (
        <div className="max-w-xl">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Allowed Values (comma-separated, use 9999 for full/pill)
          </label>
          <input
            type="text"
            value={allowedValues}
            onChange={(e) => setAllowedValues(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
          <p className="text-sm text-gray-500 mt-2">
            Common values: 0 (none), 4 (small), 8 (medium), 16 (large), 9999 (full/pill)
          </p>
        </div>
      )}
    </div>
  );
}

function TouchTab({
  rules,
  onChange,
}: {
  rules?: TouchTargetRules;
  onChange: (rules: TouchTargetRules | undefined) => void;
}) {
  const [enabled, setEnabled] = useState(!!rules);
  const [minimum, setMinimum] = useState(rules?.minimum ?? 44);

  useEffect(() => {
    if (enabled) {
      onChange({ minimum });
    } else {
      onChange(undefined);
    }
  }, [enabled, minimum]);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          id="touch-enabled"
          checked={enabled}
          onChange={(e) => setEnabled(e.target.checked)}
          className="w-4 h-4 text-primary-500 rounded"
        />
        <label htmlFor="touch-enabled" className="text-sm font-medium text-gray-700">
          Enable touch target rules
        </label>
      </div>

      {enabled && (
        <div className="max-w-xl">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Minimum Touch Target Size (px)
          </label>
          <input
            type="number"
            value={minimum}
            onChange={(e) => setMinimum(parseInt(e.target.value) || 44)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
          <p className="text-sm text-gray-500 mt-2">
            Apple recommends 44px, Material Design recommends 48px
          </p>
        </div>
      )}
    </div>
  );
}

export default Editor;
