import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import Options from './components/Options';
import Navbar from './layouts/Navbar';
import Sidebar from './layouts/Sidebar';
import type { RegionData, SelectedRegions } from './types';

const STORAGE_KEY = 'indonesia_region_selection';

// Helper function to create URL-friendly slug from name
const createSlug = (name: string): string => {
  return name
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-')
    .trim();
};

export default function App() {
  const params = useParams<{
    province?: string;
    regency?: string;
    district?: string;
  }>();
  const navigate = useNavigate();

  // State for fetched data
  const [data, setData] = useState<RegionData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch data on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/data/indonesia_regions.json');
        if (!response.ok) {
          throw new Error('Failed to fetch data');
        }
        const jsonData = await response.json();
        setData(jsonData);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Helper function to find region by slug
  const findProvinceBySlug = useMemo(
    () => (slug: string) => {
      if (!data) return null;
      return data.provinces.find((p) => createSlug(p.name) === slug) || null;
    },
    [data]
  );

  const findRegencyBySlug = useMemo(
    () => (slug: string) => {
      if (!data) return null;
      return data.regencies.find((r) => createSlug(r.name) === slug) || null;
    },
    [data]
  );

  const findDistrictBySlug = useMemo(
    () => (slug: string) => {
      if (!data) return null;
      return data.districts.find((d) => createSlug(d.name) === slug) || null;
    },
    [data]
  );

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
    if (!data) return; // Wait for data to load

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
  }, [data, navigate, params.district, params.province, params.regency]);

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
    if (!selectedProvinceObj || !data) return [];
    return data.regencies.filter(
      (r) => r.province_id === selectedProvinceObj.id
    );
  }, [selectedProvinceObj, data]);

  // Filter districts based on selected regency
  const filteredDistricts = useMemo(() => {
    if (!selectedRegencyObj || !data) return [];
    return data.districts.filter((d) => d.regency_id === selectedRegencyObj.id);
  }, [selectedRegencyObj, data]);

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
    if (!data) return;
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
    if (!data) return;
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
    if (!data) return;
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

  // Loading state
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mb-4 inline-block h-12 w-12 animate-spin rounded-full border-4 border-gray-300 border-t-blue-600"></div>
          <p className="text-gray-600">Loading data...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !data) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <p className="mb-4 text-red-600">{error || 'Failed to load data'}</p>
          <button
            onClick={() => window.location.reload()}
            className="rounded-2xl bg-blue-500 px-6 py-3 text-white hover:bg-blue-600"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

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
