// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import { Test } from "forge-std/Test.sol";
import { DocumentRegistry, MessageHashUtils } from "../src/DocumentRegistry.sol";

contract DocumentRegistryTest is Test {
    DocumentRegistry private registry;   // Instancia del contrato
    address private signer;              // Dirección simulada de firmante

    function setUp() public {
        // Se ejecuta antes de cada test
        registry = new DocumentRegistry();  // Desplegamos contrato en entorno de prueba
        signer = makeAddr("signer1");       // Crea una dirección de prueba llamada "signer1"
    }

    // Almacenar un documento correctamente
    function testStoreDocumentHash() public {
        // Simulamos los datos de un documento
        bytes32 hash = keccak256("Documento1");
        uint256 timestamp = block.timestamp;
        bytes memory signature = bytes("firma123");

        // Llamamos a la función del contrato
        registry.storeDocumentHash(hash, timestamp, signature, signer);

        // Verificamos que se haya almacenado correctamente
        (bytes32 storedHash, uint256 storedTimestamp, address storedSigner, bytes memory storedSignature) = getDocument(hash);

        assertEq(storedHash, hash);
        assertEq(storedTimestamp, timestamp);
        assertEq(storedSigner, signer);
        assertEq(keccak256(storedSignature), keccak256(signature));
    }

    // Función auxiliar para obtener los datos de un documento
    function getDocument(bytes32 _hash) internal view returns (bytes32, uint256, address, bytes memory){
        DocumentRegistry.Document memory doc = registry.getDocumentInfo(_hash);
        return (doc.hash, doc.timestamp, doc.signer, doc.signature);
    }

    //Verificar documento existente
    function testIsDocumentStored() public {
        bytes32 hash = keccak256("Documento3");
        registry.storeDocumentHash(hash, block.timestamp, bytes("sig"), signer);

        bool exists = registry.isDocumentStored(hash);
        assertTrue(exists);

        bool notExists = registry.isDocumentStored(keccak256("NoExiste"));
        assertFalse(notExists);
    }

    //Rechazar documentos duplicados
    function testCannotStoreDuplicateDocument() public {
        bytes32 hash = keccak256("Documento2");
        uint256 timestamp = block.timestamp;
        bytes memory signature = bytes("firma456");

        registry.storeDocumentHash(hash, timestamp, signature, signer);

        // Esperamos que falle si intentamos guardar el mismo hash otra vez
        vm.expectRevert("Document already exists");
        registry.storeDocumentHash(hash, timestamp, signature, signer);
    }

    //Obtener información correcta del documento
    function testGetDocumentInfoReturnsCorrectData() public {
        bytes32 hash = keccak256("Documento4");
        uint256 timestamp = 12345;
        bytes memory signature = bytes("firmaABC");

        registry.storeDocumentHash(hash, timestamp, signature, signer);
        DocumentRegistry.Document memory doc = registry.getDocumentInfo(hash);

        assertEq(doc.hash, hash);
        assertEq(doc.timestamp, timestamp);
        assertEq(doc.signer, signer);
        assertEq(keccak256(doc.signature), keccak256(signature));
    }

    //Contar e iterar documentos
    function testGetDocumentCountAndByIndex() public {
        bytes32 h1 = keccak256("Doc1");
        bytes32 h2 = keccak256("Doc2");
        bytes32 h3 = keccak256("Doc3");

        registry.storeDocumentHash(h1, block.timestamp, bytes("sig1"), signer);
        registry.storeDocumentHash(h2, block.timestamp, bytes("sig2"), signer);
        registry.storeDocumentHash(h3, block.timestamp, bytes("sig3"), signer);

        uint256 count = registry.getDocumentCount();
        assertEq(count, 3);

        bytes32 firstHash = registry.getDocumentHashByIndex(0);
        assertEq(firstHash, h1);
    }

    //Rechazar documento inexistente
    function testCannotGetNonexistentDocument() public {
        bytes32 hash = keccak256("NoExiste");

        // Esperamos que falle con el mensaje del modifier documentExists
        vm.expectRevert("Document does not exist");
        registry.getDocumentInfo(hash);
    }

    // Verificar firma de documento
    function testVerifyDocumentSignature() public {
        // 1. Preparamos datos
        bytes32 hash = keccak256("DocumentoFirmado");
        uint256 timestamp = block.timestamp;

        // 2. Creamos una firma simulada usando vm.sign()
        // Genera una clave privada de prueba
        uint256 privateKey = 0xBEEF;
        address wallet = vm.addr(privateKey);

        //Usamos MessageHashUtils para el hash firmado
        bytes32 ethSignedMessageHash = MessageHashUtils.toEthSignedMessageHash(hash);

        // Firmamos el hash (esto simula ethers.Wallet.signMessage(hash))
        (uint8 v, bytes32 r, bytes32 s) = vm.sign(privateKey, ethSignedMessageHash);
        bytes memory signature = abi.encodePacked(r, s, v);

        // 3. Almacenamos el documento con ese firmante y firma
        registry.storeDocumentHash(hash, timestamp, signature, wallet);

        // 4. Verificamos firma correcta
        bool isValid = registry.verifyDocument(hash, wallet, signature);
        assertTrue(isValid, "La firma deberia ser valida");

        // 5. Probamos con otro firmante (debe fallar)
        address otro = makeAddr("otro");
        bool isInvalid = registry.verifyDocument(hash, otro, signature);
        assertFalse(isInvalid, "La firma deberia ser invalida para otro firmante");
    }
}