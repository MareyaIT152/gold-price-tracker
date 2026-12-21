
using Microsoft.AspNetCore.Mvc;
using GoldPriceTracker.Api.Models;

namespace GoldPriceTracker.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class GoldController : ControllerBase
    {
        // قائمة أسعار الذهب في مكان واحد
        private static readonly List<GoldPrice> GoldPrices = new List<GoldPrice>
        {
            new GoldPrice { Karat = 24, PricePerGram = 34.0m },
            new GoldPrice { Karat = 22, PricePerGram = 31.2m },
            new GoldPrice { Karat = 21, PricePerGram = 29.8m },
            new GoldPrice { Karat = 18, PricePerGram = 25.5m }
        };

        // عرض أسعار جميع عيارات الذهب
        [HttpGet]
        [ProducesResponseType(StatusCodes.Status200OK)]
        public IActionResult GetGoldPrices()
        {
            return Ok(GoldPrices);
        }

        // حساب سعر الذهب والتحقق من البيانات
        [HttpGet("calculate")]
        [ProducesResponseType(StatusCodes.Status200OK)]
        [ProducesResponseType(StatusCodes.Status400BadRequest)]
        public IActionResult CalculateGoldPrice(int karat, decimal weight)
        {
            // التحقق من عيار الذهب
            if (karat != 18 && karat != 21 && karat != 22 && karat != 24)
            {
                return BadRequest(
                    "Invalid gold karat. Allowed values are 18, 21, 22, and 24."
                );
            }

            // التحقق من الوزن
            if (weight <= 0)
            {
                return BadRequest("Weight must be greater than zero.");
            }

            // البحث عن سعر العيار المطلوب
            var selectedGold = GoldPrices.FirstOrDefault(g => g.Karat == karat);

            // حساب السعر الإجمالي
            var totalPrice = selectedGold!.PricePerGram * weight;

            // إرجاع النتيجة
            return Ok(new
            {
                Karat = karat,
                Weight = weight,
                PricePerGram = selectedGold.PricePerGram,
                TotalPrice = totalPrice,
                Currency = "OMR"
            });
        }
    }
}
