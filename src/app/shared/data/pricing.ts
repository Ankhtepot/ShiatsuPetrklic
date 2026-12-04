import {EHeaderPosition, TableData} from '../../Components/table/table.component';
import {TextService} from '../../services/text.service';
import {PriceService} from '../../services/price.service';
import {T} from '../constants/text.tokens';
import {EPrice} from './prices';

// Amounts and sales live in ./prices.ts; translations only hold the wording around them ({total}, {perSession})

export function getShiatsuPricingTableData(textService: TextService, prices: PriceService): TableData {
  return {
    title: textService.get(T.pricing_shiatsu_table_title),
    headerPosition: EHeaderPosition.Center,
    headers: [textService.get(T.pricing_table_header_1), textService.get(T.pricing_table_header_2)],
    rows: [
      [
        textService.get(T.pricing_shiatsu_row_1_description),
        prices.cell(EPrice.ShiatsuSingle)
      ],
      [
        textService.get(T.pricing_shiatsu_row_2_description),
        prices.cell(EPrice.ShiatsuPackage2, textService.get(T.pricing_shiatsu_row_2_price))
      ],
      [
        textService.get(T.pricing_shiatsu_row_3_description),
        prices.cell(EPrice.ShiatsuPackage4, textService.get(T.pricing_shiatsu_row_3_price))
      ]
    ]
  };
}

export function getShibariPricingTableData(textService: TextService, prices: PriceService): TableData {
  return {
    title: textService.get(T.pricing_shibari_table_title),
    headerPosition: EHeaderPosition.Center,
    headers: [textService.get(T.pricing_table_header_1), textService.get(T.pricing_table_header_2)],
    rows: [
      [
        textService.get(T.pricing_shibari_row_1_description),
        prices.cell(EPrice.ShibariIntro)
      ],
      [
        textService.get(T.pricing_shibari_row_2_description),
        prices.cell(EPrice.Shibari90)
      ],
    ]
  };
}
