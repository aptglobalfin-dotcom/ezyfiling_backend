import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Country } from '../../service/schemas/country.schema';
import {
  IPriceBreakdown,
  ITaxBreakdown,
} from '../interfaces/tax-calculation.interface';
import { CountryIdentifier } from '../../service/enums';

@Injectable()
export class TaxService {
  constructor(
    @InjectModel(Country.name) private countryModel: Model<Country>,
  ) {}

  async calculateTaxes(
    baseAmount: number,
    countryIdentifier: CountryIdentifier,
    currency: string = 'INR',
  ): Promise<IPriceBreakdown> {
    const country = await this.countryModel.findOne({
      identifier: countryIdentifier,
      isActive: true,
    });

    if (!country || !country.taxConfig) {
      return {
        originalPrice: parseFloat(baseAmount.toFixed(2)),
        taxBreakdown: [],
        totalTaxAmount: 0,
        finalPrice: parseFloat(baseAmount.toFixed(2)),
        currency,
      };
    }

    const taxBreakdown: ITaxBreakdown[] = [];
    let totalTaxAmount = 0;

    // Calculate taxes for each active tax configuration
    country.taxConfig
      .filter((tax) => tax.isActive)
      .forEach((tax) => {
        const taxAmount = parseFloat(
          ((baseAmount * tax.percentage) / 100).toFixed(2),
        );
        totalTaxAmount = parseFloat((totalTaxAmount + taxAmount).toFixed(2));

        taxBreakdown.push({
          name: tax.name,
          percentage: tax.percentage,
          amount: taxAmount,
          isApplied: true,
          metadata: tax.metadata,
        });
      });

    return {
      originalPrice: parseFloat(baseAmount.toFixed(2)),
      taxBreakdown,
      totalTaxAmount: parseFloat(totalTaxAmount.toFixed(2)),
      finalPrice: parseFloat((baseAmount + totalTaxAmount).toFixed(2)),
      currency,
    };
  }

  async validateTaxDetails(
    taxNumber: string,
    countryIdentifier: CountryIdentifier = CountryIdentifier.INDIA,
  ): Promise<boolean> {
    const country = await this.countryModel.findOne({
      identifier: countryIdentifier,
      isActive: true,
    });

    if (!country || !country.taxConfig) {
      return true;
    }

    const requiredTaxConfigs = country.taxConfig.filter(
      (tax) => tax.isRequired,
    );

    if (requiredTaxConfigs.length === 0) {
      return true;
    }

    // For simplicity, we'll just check if the tax number matches any of the required tax configs' regex
    return requiredTaxConfigs.some((tax) => {
      if (!tax.validationRegex) return true;
      const regex = new RegExp(tax.validationRegex);
      return regex.test(taxNumber);
    });
  }
}
