import { Component } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import axios from 'axios';

interface City {
  id: number;
  name: string;
  population?: number;
}

interface District {
  id: number;
  name: string;
  population?: number;
}

interface Category {
  id: number;
  name: string;
}

interface Apartment {
  id: number;
  number: number;
  name: string;
  category: { id: number; name: string };
  district: { id: number; name: string };
  city: { id: number; name: string };
  is_active: boolean;
  status: string;
  manager: { name: string; surname: string };
  flats: string[];
}

@Component({
  selector: 'app-city-list',
  standalone: true,
  imports: [CommonModule, DecimalPipe],
  templateUrl: './citylist.component.html',
})
export class CityListComponent {
  cities: City[] = [];
  districts: District[] = [];
  categories: Category[] = [];
  apartments: Apartment[] = [];

  openedCityId: number | null = null;
  openedDistrictId: number | null = null;

  sidebarOpen = false;
  loading = false;
  page = 1;
  currentView: 'cities' | 'districts' | 'categories' | 'apartments' = 'cities';
  darkMode = true;

  async ngOnInit() {
    await this.loadCities();
  }

  toggleTheme() {
    this.darkMode = !this.darkMode;
  }

  get token() {
    return localStorage.getItem('token') || '';
  }

  // Şehirleri yükle
  async loadCities() {
    this.loading = true;
    try {
      const res = await axios.get(
        `https://api.elips.net.tr/v1/city?page=${this.page}&limit=10`,
        { headers: { Authorization: `Bearer ${this.token}` } }
      );
      this.cities = res.data?.data || [];
    } catch (err) {
      console.error('İller alınamadı:', err);
    } finally {
      this.loading = false;
    }
  }

  // İlçeleri aç/kapat
  async toggleDistricts(cityId: number) {
    if (this.openedCityId === cityId) {
      this.openedCityId = null;
      this.districts = [];
      this.categories = [];
      this.currentView = 'cities';
      return;
    }

    this.openedCityId = cityId;
    this.loading = true;
    try {
      const res = await axios.get(
        `https://api.elips.net.tr/v1/district/by-city/${cityId}`,
        { headers: { Authorization: `Bearer ${this.token}` } }
      );
      this.districts = res.data?.data || [];
      this.categories = [];
      this.currentView = 'districts';
    } catch (err) {
      console.error('İlçeler alınamadı:', err);
    } finally {
      this.loading = false;
    }
  }

  // Kategorileri aç/kapat
  async toggleCategories(districtId: number) {
    if (this.openedDistrictId === districtId) {
      this.openedDistrictId = null;
      this.categories = [];
      this.currentView = 'districts';
      return;
    }

    this.openedDistrictId = districtId;
    this.loading = true;
    try {
      const res = await axios.get(`https://api.elips.net.tr/v1/category`, {
        params: {
          district_id: districtId,
          city_id: this.openedCityId,
          page: 1,
          limit: 10,
        },
        headers: { Authorization: `Bearer ${this.token}`, Accept: 'application/json' },
      });
      this.categories = res.data?.data || [];
      this.currentView = 'categories';
    } catch (err) {
      console.error('Kategoriler alınamadı:', err);
    } finally {
      this.loading = false;
    }
  }

  // Apartmanları aç/kapat
  async toggleApartments(categoryId: number) {
    if (!this.openedCityId || !this.openedDistrictId) return;
     
    this.loading = true;
    try {
      const res = await axios.get(`https://api.elips.net.tr/v1/apartment`, {
        params: {
          city_id: this.openedCityId,
          district_id: this.openedDistrictId,
          category_id: categoryId,
          page: 1,
          limit: 10,
          isSelectbox: 'false',
        },
        headers: { Authorization: `Bearer ${this.token}`, Accept: 'application/json' },
      });
      this.apartments = res.data?.data || [];
      this.currentView = 'apartments';
      console.log('Apartmanlar:', this.apartments); // Debug için
    } catch (err) {
      console.error('Apartmanlar alınamadı:', err);
    } finally {
      this.loading = false;
    }
  }

  changeView(view: 'cities' | 'districts' | 'categories' | 'apartments') {
    this.currentView = view;
  }

  openSidebar() {
    this.sidebarOpen = true;
  }

  closeSidebar() {
    this.sidebarOpen = false;
  }
}
