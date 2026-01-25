// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract LandRegistry {
    
    struct LandParcel {
        uint256 parcelId;
        string khasraNumber;
        address currentOwner;
        uint256 registrationDate;
        bytes32 initialDocHash;
    }
    
    mapping(uint256 => LandParcel) public parcels;
    mapping(string => uint256) public khasraToParcelId; 
    uint256 public totalParcels;
    
    event ParcelRegistered(
        uint256 indexed parcelId,
        string khasraNumber,
        address indexed owner
    );
    
    function registerParcel(
        string memory _khasraNumber,
        address _owner,
        bytes32 _documentHash
    ) external returns (uint256) {
        require(khasraToParcelId[_khasraNumber] == 0, "Already registered");
        
        totalParcels++;
        
        parcels[totalParcels] = LandParcel({
            parcelId: totalParcels,
            khasraNumber: _khasraNumber,
            currentOwner: _owner,
            registrationDate: block.timestamp,
            initialDocHash: _documentHash
        });
        
        khasraToParcelId[_khasraNumber] = totalParcels;  
        
        emit ParcelRegistered(totalParcels, _khasraNumber, _owner);
        
        return totalParcels;
    }
    
    function getParcel(uint256 _parcelId) external view returns (LandParcel memory) {
        return parcels[_parcelId];
    }

    function getParcelByKhasra(string memory _khasraNumber) 
      external 
      view 
      returns (LandParcel memory) {
      uint256 parcelId = khasraToParcelId[_khasraNumber];
      require(parcelId > 0, "Parcel not found");
      return parcels[parcelId];
    }
}
