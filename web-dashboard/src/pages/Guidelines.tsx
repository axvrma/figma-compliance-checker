import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DesignGuidelines } from '../types';
import { presetGuidelines } from '../data/presets';

const STORAGE_KEY = 'design-compliance-guidelines';

function Guidelines() {
  const [guidelines, setGuidelines] = useState<DesignGuidelines[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      setGuidelines(JSON.parse(stored));
    } else {
      setGuidelines(presetGuidelines);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(presetGuidelines));
    }
  }, []);

  const handleDelete = (id: string) => {
    if (!confirm('Are you sure you want to delete this guideline?')) return;
    const updated = guidelines.filter((g) => g.id !== id);
    setGuidelines(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const handleDuplicate = (guideline: DesignGuidelines) => {
    const newGuideline: DesignGuidelines = {
      ...guideline,
      id: `${guideline.id}-copy-${Date.now()}`,
      name: `${guideline.name} (Copy)`,
    };
    const updated = [...guidelines, newGuideline];
    setGuidelines(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const handleExport = (guideline: DesignGuidelines) => {
    const json = JSON.stringify(guideline, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${guideline.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Design Guidelines</h1>
          <p className="text-gray-600 mt-1">
            Manage your design system guidelines and presets
          </p>
        </div>
        <Link
          to="/editor"
          className="inline-flex items-center px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
        >
          <span className="mr-2">+</span>
          Create New
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {guidelines.map((guideline) => (
          <div
            key={guideline.id}
            className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
          >
            <div className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {guideline.name}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">v{guideline.version}</p>
                </div>
                <span className="px-2 py-1 text-xs font-medium bg-primary-50 text-primary-600 rounded">
                  {Object.keys(guideline.rules).length} rules
                </span>
              </div>

              {guideline.description && (
                <p className="text-gray-600 text-sm mt-3">{guideline.description}</p>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                {guideline.rules.spacing && (
                  <span className="px-2 py-1 text-xs bg-blue-50 text-blue-600 rounded">
                    Spacing ({guideline.rules.spacing.baseUnit}px base)
                  </span>
                )}
                {guideline.rules.typography && (
                  <span className="px-2 py-1 text-xs bg-green-50 text-green-600 rounded">
                    Typography ({Object.keys(guideline.rules.typography.scales).length} scales)
                  </span>
                )}
                {guideline.rules.colors && (
                  <span className="px-2 py-1 text-xs bg-purple-50 text-purple-600 rounded">
                    Colors ({Object.keys(guideline.rules.colors.palette).length} groups)
                  </span>
                )}
                {guideline.rules.cornerRadius && (
                  <span className="px-2 py-1 text-xs bg-orange-50 text-orange-600 rounded">
                    Radius
                  </span>
                )}
                {guideline.rules.touchTargets && (
                  <span className="px-2 py-1 text-xs bg-pink-50 text-pink-600 rounded">
                    Touch ({guideline.rules.touchTargets.minimum}px min)
                  </span>
                )}
              </div>
            </div>

            <div className="px-6 py-3 bg-gray-50 border-t border-gray-100 flex justify-between">
              <div className="flex gap-2">
                <Link
                  to={`/editor/${guideline.id}`}
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                >
                  Edit
                </Link>
                <button
                  onClick={() => handleDuplicate(guideline)}
                  className="text-sm text-gray-600 hover:text-gray-700"
                >
                  Duplicate
                </button>
                <button
                  onClick={() => handleExport(guideline)}
                  className="text-sm text-gray-600 hover:text-gray-700"
                >
                  Export
                </button>
              </div>
              <button
                onClick={() => handleDelete(guideline.id)}
                className="text-sm text-red-600 hover:text-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {guidelines.length === 0 && (
        <div className="text-center py-12">
          <div className="text-4xl mb-4">📐</div>
          <h3 className="text-lg font-medium text-gray-900">No guidelines yet</h3>
          <p className="text-gray-600 mt-1">
            Create your first design guideline to get started
          </p>
          <Link
            to="/editor"
            className="inline-flex items-center mt-4 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
          >
            Create Guideline
          </Link>
        </div>
      )}
    </div>
  );
}

export default Guidelines;
