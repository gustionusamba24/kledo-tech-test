import { useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import Options from './components/Options';
import regionData from './data/indonesia_regions.json';
import Navbar from './layouts/Navbar';
import Sidebar from './layouts/Sidebar';
import type { RegionData, SelectedRegions } from './types';

const data = regionData as RegionData;

const STORAGE_KEY = 'indonesia_region_selection';

// Helper function to create URL-friendly slug from name
const createSlug = (name: string): string => {
  return name
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w\-]+/g, '')
    .replace(/\-\-+/g, '-')
    .trim();
};

// Helper function to find region by slug
const findProvinceBySlug = (slug: string) => {
  return data.provinces.find((p) => createSlug(p.name) === slug) || null;
};

const findRegencyBySlug = (slug: string) => {
  return data.regencies.find((r) => createSlug(r.name) === slug) || null;
};

const findDistrictBySlug = (slug: string) => {
  return data.districts.find((d) => createSlug(d.name) === slug) || null;
};

export default function App() {
  const params = useParams<{
    province?: string;
    regency?: string;
    district?: string;
  }>();
  const navigate = useNavigate();

  // Derive state from URL params (slugs)
  const selectedProvinceSlug = params.province || '';
  const selectedRegencySlug = params.regency || '';
  const selectedDistrictSlug = params.district || '';

  // Find actual region objects from slugs
  const selectedProvinceObj = selectedProvinceSlug
    ? findProvinceBySlug(selectedProvinceSlug)
    : null;
  const selectedRegencyObj = selectedRegencySlug
    ? findRegencyBySlug(selectedRegencySlug)
    : null;
  const selectedDistrictObj = selectedDistrictSlug
    ? findDistrictBySlug(selectedDistrictSlug)
    : null;

  // On mount, if no params but localStorage has data, navigate to that URL
  useEffect(() => {
    const hasParams = params.province || params.regency || params.district;
    if (!hasParams) {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (parsed.province) {
            let path = `/${parsed.province}`;
            if (parsed.regency) {
              path += `/${parsed.regency}`;
              if (parsed.district) {
                path += `/${parsed.district}`;
              }
            }
            navigate(path, { replace: true });
          }
        } catch {
          // Ignore parse errors
        }
      }
    }
  }, []);

  // Persist to localStorage whenever URL params change
  useEffect(() => {
    const selection = {
      province: selectedProvinceSlug,
      regency: selectedRegencySlug,
      district: selectedDistrictSlug,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(selection));
  }, [selectedProvinceSlug, selectedRegencySlug, selectedDistrictSlug]);

  // Filter regencies based on selected province
  const filteredRegencies = useMemo(() => {
    if (!selectedProvinceObj) return [];
    return data.regencies.filter(
      (r) => r.province_id === selectedProvinceObj.id
    );
  }, [selectedProvinceObj]);

  // Filter districts based on selected regency
  const filteredDistricts = useMemo(() => {
    if (!selectedRegencyObj) return [];
    return data.districts.filter((d) => d.regency_id === selectedRegencyObj.id);
  }, [selectedRegencyObj]);

  // Get selected region objects
  const selectedRegions: SelectedRegions = useMemo(() => {
    return {
      province: selectedProvinceObj,
      regency: selectedRegencyObj,
      district: selectedDistrictObj,
    };
  }, [selectedProvinceObj, selectedRegencyObj, selectedDistrictObj]);

  // Build breadcrumb items
  const breadcrumbItems = useMemo(() => {
    const items = ['Indonesia'];
    if (selectedRegions.province) items.push(selectedRegions.province.name);
    if (selectedRegions.regency) items.push(selectedRegions.regency.name);
    if (selectedRegions.district) items.push(selectedRegions.district.name);
    return items;
  }, [selectedRegions]);

  const handleProvinceChange = (value: string) => {
    if (value) {
      const province = data.provinces.find((p) => p.id === parseInt(value));
      if (province) {
        const slug = createSlug(province.name);
        navigate(`/${slug}`, { replace: true });
      }
    } else {
      navigate('/', { replace: true });
    }
  };

  const handleRegencyChange = (value: string) => {
    if (value && selectedProvinceObj) {
      const regency = data.regencies.find((r) => r.id === parseInt(value));
      if (regency) {
        const provinceSlug = createSlug(selectedProvinceObj.name);
        const regencySlug = createSlug(regency.name);
        navigate(`/${provinceSlug}/${regencySlug}`, { replace: true });
      }
    } else if (selectedProvinceObj) {
      const provinceSlug = createSlug(selectedProvinceObj.name);
      navigate(`/${provinceSlug}`, { replace: true });
    }
  };

  const handleDistrictChange = (value: string) => {
    if (value && selectedProvinceObj && selectedRegencyObj) {
      const district = data.districts.find((d) => d.id === parseInt(value));
      if (district) {
        const provinceSlug = createSlug(selectedProvinceObj.name);
        const regencySlug = createSlug(selectedRegencyObj.name);
        const districtSlug = createSlug(district.name);
        navigate(`/${provinceSlug}/${regencySlug}/${districtSlug}`, {
          replace: true,
        });
      }
    } else if (selectedProvinceObj && selectedRegencyObj) {
      const provinceSlug = createSlug(selectedProvinceObj.name);
      const regencySlug = createSlug(selectedRegencyObj.name);
      navigate(`/${provinceSlug}/${regencySlug}`, { replace: true });
    }
  };

  const handleReset = () => {
    localStorage.removeItem(STORAGE_KEY);
    navigate('/', { replace: true });
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar
        provinces={data.provinces}
        regencies={filteredRegencies}
        districts={filteredDistricts}
        selectedProvince={selectedProvinceObj?.id.toString() || ''}
        selectedRegency={selectedRegencyObj?.id.toString() || ''}
        selectedDistrict={selectedDistrictObj?.id.toString() || ''}
        onProvinceChange={handleProvinceChange}
        onRegencyChange={handleRegencyChange}
        onDistrictChange={handleDistrictChange}
        onReset={handleReset}
      />
      <div className="flex flex-1 flex-col">
        <Navbar breadcrumbItems={breadcrumbItems} />
        <main className="flex-1 overflow-auto p-8">
          <Options selected={selectedRegions} />
        </main>
      </div>
    </div>
  );
}
