import { EXAMPLE_ACTIONS, IExampleAction } from "@shared/context/example.types";
import { IExampleState } from "@shared/example/example.types";

export const initialState: IExampleState = {
    characters: [],
    selectedCharacter: null,
    loading: false,
    error: null,
};

export const exampleReducer = (state: IExampleState, action: IExampleAction): IExampleState => {
    switch (action.type) {
        case EXAMPLE_ACTIONS.FETCH_START:
            return { ...state, loading: true, error: null };
        case EXAMPLE_ACTIONS.FETCH_CHARACTERS_SUCCESS:
            return { ...state, loading: false, characters: action.payload };
        case EXAMPLE_ACTIONS.FETCH_CHARACTER_DETAIL_SUCCESS:
            return { ...state, loading: false, selectedCharacter: action.payload };
        case EXAMPLE_ACTIONS.FETCH_ERROR:
            return { ...state, loading: false, error: action.payload };
        case EXAMPLE_ACTIONS.CLEAR_SELECTED_CHARACTER:
            return { ...state, selectedCharacter: initialState.selectedCharacter };
        default:
            return state;
    }
}