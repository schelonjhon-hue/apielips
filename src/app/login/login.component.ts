import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { jwtVerify, importSPKI } from 'jose';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  loading: boolean = false;

  constructor(private router: Router) {}

  // 🔐 JWT doğrulama için Public Key
  private publicKey = `-----BEGIN PUBLIC KEY-----
MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAqxBwJS1TB6SVwHBPxlhk
Bpl2L2e/g28qNLOcfDoe+5Q81a2hxoMNO4of1WU+LXs/yWVz99GPZ+nGZ9bAtY5l
a9CthDPurWANM9KDcukqg0klfk+NE0qxLUjU9QbPkzES2hWDkFysX+ZAMsG/x4Wx
dTnqzgH42ugL0F0NP5feW451EbYUyoT+tP99tOXSTWcTX3KsttmizB+FMexdymUh
z6A1GUrEVmT2WN1mh0NcHxeT+zrmj9FaHAk2ENwTWlyRZJVvjfDRV9YLzshlTXDB
FeGqwG5i6h3cusDAUw+dAFR7edtREXmv48/+/MkvCEPv34EP0ywrD+Z/0f38UHiL
RwIDAQAB
-----END PUBLIC KEY-----`;

  // 🔹 Giriş fonksiyonu
  async onSubmit() {
    this.loading = true;
    try {
      const response = await fetch('https://api.elips.net.tr/v1/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: this.email,
          password: this.password
        })
      });

      if (!response.ok) {
        alert('❌ Giriş başarısız! Bilgilerinizi kontrol edin.');
        return;
      }

      const data = await response.json();
      const token = data.token;

      if (!token) {
        alert('❌ Token alınamadı!');
        return;
      }

      // 🔍 Token doğrulama
      const publicKeyImported = await importSPKI(this.publicKey, 'RS256');
      await jwtVerify(token, publicKeyImported);

      // 🔸 Token kaydet
      localStorage.setItem('token', token);

      alert('✅ Giriş başarılı!');
      this.router.navigate(['/cities']);
    } catch (error) {
      console.error('Token doğrulama hatası:', error);
      alert('⚠️ Giriş başarısız veya sunucuya ulaşılamadı!');
    } finally {
      this.loading = false;
    }
  }
}
