namespace GoldPriceTracker.Api.Models
{
    public class GoldPrice
    {
        public int Karat { get; set; }

        public decimal PricePerGram { get; set; }

        public string Currency { get; set; } = "OMR";
    }
}