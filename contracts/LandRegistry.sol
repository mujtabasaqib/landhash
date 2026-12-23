// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";

contract LandRegistry is ERC721 {

    struct LandParcel {
        uint256 parcelId;
        string  khasraNumber;
        address currentOwner;
        uint256 registrationDate;
        bytes32 initialDocHash;
    }

    mapping(uint256 => LandParcel) public parcels;
    mapping(string => uint256)     public khasraToParcelId;
    uint256 public totalParcels;

    event ParcelRegistered(uint256 indexed parcelId, string khasraNumber, address indexed owner);
    event ParcelTransferred(uint256 indexed parcelId, address indexed from, address indexed to);

    constructor() ERC721("PakistanLandParcel", "PLP") {}

    function registerParcel(
        string memory _khasraNumber,
        address _owner,
        bytes32 _documentHash
    ) external returns (uint256) {
        require(khasraToParcelId[_khasraNumber] == 0, "Already registered");

        totalParcels++;
        parcels[totalParcels] = LandParcel({
            parcelId:         totalParcels,
            khasraNumber:     _khasraNumber,
            currentOwner:     _owner,
            registrationDate: block.timestamp,
            initialDocHash:   _documentHash
        });
        khasraToParcelId[_khasraNumber] = totalParcels;

        _safeMint(_owner, totalParcels);

        emit ParcelRegistered(totalParcels, _khasraNumber, _owner);
        return totalParcels;
    }

    // Custodial transfer — your backend calls this directly.
    // No wallet approval needed from the citizen.
    function custodialTransfer(
        uint256 _parcelId,
        address _from,
        address _to
    ) external {
        require(ownerOf(_parcelId) == _from, "Not current owner");
        require(_to != address(0), "Invalid recipient");

        parcels[_parcelId].currentOwner = _to;
        _transfer(_from, _to, _parcelId);

        emit ParcelTransferred(_parcelId, _from, _to);
    }

    function getParcel(uint256 _parcelId) external view returns (LandParcel memory) {
        return parcels[_parcelId];
    }

    function getParcelByKhasra(string memory _khasraNumber) external view returns (LandParcel memory) {
        uint256 parcelId = khasraToParcelId[_khasraNumber];
        require(parcelId > 0, "Parcel not found");
        return parcels[parcelId];
    }
}