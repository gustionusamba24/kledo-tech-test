import ResetButton from '../components/ResetButton';
import SelectInput from '../components/SelectInput';
import type { District, Province, Regency } from '../types';

interface SidebarProps {
  provinces: Province[];
  regencies: Regency[];
  districts: District[];
  selectedProvince: string;
  selectedRegency: string;
  selectedDistrict: string;
  onProvinceChange: (value: string) => void;
  onRegencyChange: (value: string) => void;
  onDistrictChange: (value: string) => void;
  onReset: () => void;
}

export default function Sidebar({
  provinces,
  regencies,
  districts,
  selectedProvince,
  selectedRegency,
  selectedDistrict,
  onProvinceChange,
  onRegencyChange,
  onDistrictChange,
  onReset,
}: SidebarProps) {
  return (
    <aside className="flex h-screen w-80 flex-col border-r-2 border-gray-200 bg-white p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Frontend Assessment
        </h1>
      </div>

      <div className="flex flex-1 flex-col gap-6">
        <SelectInput
          label="Provinsi"
          value={selectedProvince}
          onChange={onProvinceChange}
          options={provinces}
          placeholder="Pilih Provinsi"
        />

        <SelectInput
          label="Kota/Kabupaten"
          value={selectedRegency}
          onChange={onRegencyChange}
          options={regencies}
          disabled={!selectedProvince}
          placeholder="Pilih Kota/Kabupaten"
        />

        <SelectInput
          label="Kecamatan"
          value={selectedDistrict}
          onChange={onDistrictChange}
          options={districts}
          disabled={!selectedRegency}
          placeholder="Pilih Kecamatan"
        />

        <div className="mt-4">
          <ResetButton onClick={onReset} />
        </div>
      </div>
    </aside>
  );
}
