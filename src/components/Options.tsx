import type { SelectedRegions } from '../types';

interface OptionsProps {
  selected: SelectedRegions;
}

export default function Options({ selected }: OptionsProps) {
  return (
    <div className="rounded-2xl border-2 border-gray-200 bg-white p-6">
      <h2 className="mb-6 text-xl font-semibold text-gray-900">
        Pilihan Wilayah
      </h2>
      <div className="space-y-4">
        {selected.province && (
          <div>
            <p className="mb-1 text-sm font-medium text-gray-500">Provinsi</p>
            <p className="text-base text-gray-900">{selected.province.name}</p>
          </div>
        )}
        {selected.regency && (
          <div>
            <p className="mb-1 text-sm font-medium text-gray-500">
              Kota/Kabupaten
            </p>
            <p className="text-base text-gray-900">{selected.regency.name}</p>
          </div>
        )}
        {selected.district && (
          <div>
            <p className="mb-1 text-sm font-medium text-gray-500">Kecamatan</p>
            <p className="text-base text-gray-900">{selected.district.name}</p>
          </div>
        )}
        {!selected.province && !selected.regency && !selected.district && (
          <p className="py-4 text-center text-gray-400">
            Belum ada wilayah yang dipilih
          </p>
        )}
      </div>
    </div>
  );
}
