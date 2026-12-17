using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace FactorySimulator.Server.Contracts
{
    public class PurchaseResourceRequest
    {
        public Guid resourceId { get; set; }
        public int Amount { get; set; }
        public Guid warehouseId { get; set; }
    }
}