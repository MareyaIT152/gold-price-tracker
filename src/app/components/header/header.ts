
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  AccessibilityComponent
} from '../accessibility/accessibility';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule,
    AccessibilityComponent
  ],
  templateUrl: './header.html',
  styleUrl: './header.css'
})
export class HeaderComponent implements OnInit {

  isDarkMode = false;

  ngOnInit(): void {

    const saved = localStorage.getItem('darkMode');

    this.isDarkMode = saved === 'true';

    if (this.isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }

  toggleDarkMode(): void {

    this.isDarkMode = !this.isDarkMode;

    if (this.isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    localStorage.setItem(
      'darkMode',
      String(this.isDarkMode)
    );
  }
}
