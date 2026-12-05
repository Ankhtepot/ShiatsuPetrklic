import {Component, Input, computed, input} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-generic-button',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './button-generic.component.html',
  styleUrls: ['./button-generic.component.scss']
})
export class GenericButtonComponent {
  @Input() public label: string = '';

  @Input() public textColor?: string;
  @Input() public backgroundColor?: string;
  @Input() public border?: string;
  @Input() public width?: string;
  @Input() public height?: string;
  @Input() public fontSize?: string;
  @Input() public margin?: string;
  disabled = input(false);

  public styles = computed(() => ({
    // Unset = the shared .custom-button look (styles/_buttons.scss)
    color: this.textColor,
    background: this.backgroundColor,
    border: this.border,
    width: this.width ?? '80%',
    height: this.height ?? 'auto',
    fontSize: this.fontSize ?? '1em',
    margin: this.margin ?? '0.5em auto',
  }));
}
